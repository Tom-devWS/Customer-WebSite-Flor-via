import {publicOrigin,deliver,simulation,testMode,recipient,configured} from './mail.js';
import { emailPattern } from './src/lib/email.js';
import { DatabaseSync } from 'node:sqlite';
import { randomInt, randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { services } from './src/lib/services.js';

const token = () => randomBytes(32).toString('hex');
const digest = s => createHash('sha256').update(s).digest('hex');
const derive = (pass,salt) => promisify(scrypt)(pass,salt,64,{N:131072,r:8,p:1,maxmem:180*1024*1024});
const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());
function check(ok,message='Requête incorrecte.',status=400){
  if(!ok) throw Object.assign(new Error(message),{status});
}
export function createApi(){
  const folder=process.env.LM_DATA || join(homedir(),'.loris-maquette');
  mkdirSync(folder,{recursive:true,mode:0o700});
  const db=new DatabaseSync(join(folder,'site.sqlite'));
  const sql=s=>db.prepare(s);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;'+
    'CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,name TEXT,salt TEXT,hash TEXT,admin INTEGER);'+
    'CREATE UNIQUE INDEX IF NOT EXISTS single_admin ON users(admin) WHERE admin=1;'+
    'CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,uid INTEGER REFERENCES users,expires INTEGER);'+
    'CREATE TABLE IF NOT EXISTS zones(name TEXT PRIMARY KEY COLLATE NOCASE,active INTEGER);'+
    'CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY,rate INTEGER);'+
    'CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY,uid INTEGER REFERENCES users,job TEXT,town TEXT,period TEXT,description TEXT,status TEXT,discount INTEGER,created TEXT);'+
    'CREATE TABLE IF NOT EXISTS reviews(job_id INTEGER PRIMARY KEY REFERENCES jobs(id) ON DELETE CASCADE,rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),comment TEXT NOT NULL,created TEXT NOT NULL);'+
    "INSERT OR IGNORE INTO zones VALUES ('Sierre',1),('Vercorin',1); INSERT OR IGNORE INTO config VALUES(1,0)");
  if(!sql('PRAGMA table_info(users)').all().some(c=>c.name==='verified')){
    db.exec('ALTER TABLE users ADD COLUMN verified INTEGER NOT NULL DEFAULT 0; DELETE FROM sessions;');
  }
  if(!sql('PRAGMA table_info(jobs)').all().some(c=>c.name==='notice')){
    db.exec("ALTER TABLE jobs ADD COLUMN notice TEXT DEFAULT ''");
  }
  const pending=new Map(), sent=new Map();
  function session(uid,sid,setCookie){
    const key=token();
    sql('DELETE FROM sessions WHERE id=?').run(sid);
    sql('INSERT INTO sessions VALUES(?,?,?)').run(digest(key),uid,Date.now()+8*3600000);
    setCookie(key,28800);
  }
  let code='';
  if(!sql('SELECT id FROM users WHERE admin=1').get()){
    code=publicOrigin ? (process.env.ADMIN_SETUP_CODE||'') : randomBytes(12).toString('hex');
    if(publicOrigin && code.length<24) throw Error('ADMIN_SETUP_CODE requis, 24 caractères minimum.');
    if(!publicOrigin) console.log('Code admin unique : '+code);
  }
  const attempts=new Map();
  let busy=0;
  const cookie='lm_session';
  return async function api(req,res,next){
    if(!req.url.startsWith('/api/'))return next();
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control','no-store');
    const send=data=>res.end(JSON.stringify(data));
    const setCookie=(value,age)=>res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(publicOrigin||req.socket.encrypted?'; Secure':''));
    try{
      check(publicOrigin ? new URL(publicOrigin).host===req.headers.host : /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host),'Accès local uniquement.',403);
      const sid=digest(req.headers.cookie?.match(/(?:^|; )lm_session=([a-f0-9]{64})(?:;|$)/)?.[1]||'');
      sql('DELETE FROM sessions WHERE expires<=?').run(Date.now());
      const user=sql('SELECT u.id,u.name,u.email,u.admin FROM users u JOIN sessions s ON u.id=s.uid WHERE s.id=? AND u.verified=?').get(sid,simulation?2:1);
      const rate=sql('SELECT rate FROM config').get().rate;
      const eligible=user && !!sql("SELECT id FROM jobs WHERE uid=? AND job=? AND status='Terminée'").get(user.id,services[1].title);
      const path=req.url.slice(5);
      if(path==='state' && req.method==='GET'){
        const jobs=!user?[]:user.admin?
          sql('SELECT j.*,u.name,u.email FROM jobs j JOIN users u ON j.uid=u.id ORDER BY j.id DESC').all():
          sql('SELECT j.*,r.rating,r.comment FROM jobs j LEFT JOIN reviews r ON r.job_id=j.id WHERE j.uid=? ORDER BY j.id DESC').all(user.id);
        const reviews=sql("SELECT j.job,r.rating,r.comment,r.created FROM reviews r JOIN jobs j ON r.job_id=j.id WHERE j.status='Terminée' ORDER BY r.created DESC,r.job_id DESC").all();
        return send({simulation,mailReady:configured,testMode,user,rate,eligible,jobs,reviews,zones:sql('SELECT * FROM zones ORDER BY active DESC,name').all()});
      }
      check(req.method==='POST' && req.headers['content-type']==='application/json' && req.headers.origin===(publicOrigin||'http://'+req.headers.host),'Origine refusée.',403);
      let raw='';
      req.setEncoding('utf8');
      for await(const chunk of req){raw+=chunk;check(raw.length<10000)}
      const data=JSON.parse(raw);
      check(data && typeof data==='object');
      const field=(key,max)=>{const s=data[key];check(typeof s==='string' && s.trim() && s.length<=max);return s.trim()};
      for(const [k,v] of pending)if(v.until<=Date.now())pending.delete(k);
      for(const [k,v] of sent)if(v<=Date.now())sent.delete(k);
      if(path==='verify'){
        const id=field('challenge',64);
        const entry=pending.get(id);
        check(entry && entry.until>Date.now(),'Code expiré. Recommencez la vérification.');
        if(++entry.tries>=5)pending.delete(id);
        check(typeof data.otp==='string' && /^\d{6}$/.test(data.otp) && timingSafeEqual(Buffer.from(entry.proof),Buffer.from(digest(id+data.otp))),'Code incorrect. Après cinq essais, demandez un nouveau code.');
        pending.delete(id);
        const {email,name,salt,hash,admin}=entry;
        let uid=entry.uid;
        if(uid){
          check(sql('SELECT id FROM users WHERE id=? AND email=? AND hash=?').get(uid,email,hash),'Compte modifié. Reconnectez-vous.');
          sql('UPDATE users SET verified=? WHERE id=?').run(simulation?2:1,uid);
        }else{
          check(!sql('SELECT id FROM users WHERE email=?').get(email),'Adresse déjà utilisée.');
          if(admin)check(code && code===entry.adminCode,'Code administrateur expiré.');
          uid=sql('INSERT INTO users(email,name,salt,hash,admin,verified) VALUES(?,?,?,?,?,?)').run(email,name,salt,hash,Number(admin),simulation?2:1).lastInsertRowid;
          if(admin)code='';
        }
        session(uid,sid,setCookie);
      }else if(path==='logout'){
        sql('DELETE FROM sessions WHERE id=?').run(sid);setCookie('',0);
      }else if(['register','login','admin'].includes(path)){
        const ip=req.socket.remoteAddress;
        const now=Date.now(),recent=(attempts.get(ip)||[]).filter(n=>now-n<60000);
        check(recent.length<15 && busy<2,'Veuillez réessayer dans une minute.',429);
        attempts.set(ip,[...recent,now]);
        const email=field('email',160).toLowerCase();
        check(emailPattern.test(email) && email.split('@')[0].length<=64,'Adresse e-mail invalide.');
        check(typeof data.password==='string' && data.password.length>=12 && data.password.length<=128,'Choisissez entre 12 et 128 caractères.');
        const admin=path==='admin';
        if(admin)check(code && code===data.code,'Code administrateur invalide ou déjà utilisé.',403);
        const existing=sql('SELECT * FROM users WHERE email=?').get(email);
        const salt=existing?.salt||token();
        let hash;
        busy++;
        try{hash=await derive(data.password,salt)}finally{busy--}
        if(path==='login'){
          check(existing && timingSafeEqual(hash,Buffer.from(existing.hash,'hex')),'Adresse ou mot de passe incorrect.',401);
          if(existing.verified===(simulation?2:1)){session(existing.id,sid,setCookie);return send({ok:true})}
        }else{
          check(!existing,'Adresse déjà utilisée. Connectez-vous.');
        }
        const name=existing?.name||field('name',80);
        check(!sent.has(email) && sent.size<25 && pending.size<150,'Patientez une minute avant un nouvel envoi.',429);
        const id=token(),otp=String(randomInt(1000000)).padStart(6,'0');
        sent.set(email,Date.now()+60000);
        try{
          await deliver(email,'Vérification de votre adresse e-mail','Votre code de vérification est '+otp+'. Il expire dans 10 minutes. Ne le communiquez à personne. Ignorez ce message si vous n’avez rien demandé.');
        }catch{
          sent.delete(email);
          check(false,'Envoi du code impossible. Vérifiez la configuration e-mail du serveur.',503);
        }
        for(const [key,v] of pending)if(v.email===email)pending.delete(key);
        pending.set(id,{proof:digest(id+otp),until:Date.now()+600000,tries:0,uid:existing?.id,email,name,salt,hash:hash.toString('hex'),admin,adminCode:admin?code:null});
        return send({challenge:id,simulation});
      }else{
        check(user,'Connectez-vous à nouveau.',401);
        if(path==='review'||path==='remove-review'){
          check(!user.admin && Number.isSafeInteger(data.id),'Demande invalide.',403);
          const owned=sql("SELECT id FROM jobs WHERE id=? AND uid=? AND status='Terminée'").get(data.id,user.id);
          check(owned,'Seul le client de cette intervention terminée peut donner son avis.',403);
          if(path==='remove-review'){
            sql('DELETE FROM reviews WHERE job_id=?').run(data.id);
          }else{
            check(Number.isInteger(data.rating) && data.rating>=1 && data.rating<=5,'Choisissez une note de 1 à 5.');
            const comment=field('comment',800);
            check(comment.length>=5,'Précisez votre avis en cinq caractères minimum.');
            sql('INSERT INTO reviews(job_id,rating,comment,created) VALUES(?,?,?,?) ON CONFLICT(job_id) DO UPDATE SET rating=excluded.rating,comment=excluded.comment,created=excluded.created').run(data.id,data.rating,comment,today());
          }
        }else if(path==='book'){
          check(!user.admin,'Un compte client est nécessaire.',403);
          const job=field('job',90),town=field('town',80),description=field('description',1500),period=data.period;
          check([...services.map(s=>s.title),'Plusieurs travaux ou autre demande'].includes(job));
          check(sql('SELECT name FROM zones WHERE name=? AND active=1').get(town),'Cette zone n’est pas ouverte aux demandes.');
          check(period==='' || (typeof period==='string' && /^\d{4}-\d\d-\d\d$/.test(period) && period>=today() && Number.isFinite(Date.parse(period)) && new Date(period).toISOString().startsWith(period)),'Date invalide.');
          check(!sql("SELECT id FROM jobs WHERE uid=? AND job=? AND town=? AND period=? AND description=? AND status='En attente'").get(user.id,job,town,period,description),'Demande déjà en attente.');
          const count=sql('SELECT COUNT(*) AS n FROM jobs WHERE uid=? AND created=?').get(user.id,today()).n;
          check(count<10,'Limite de dix demandes par jour atteinte.',429);
          const inserted=sql('INSERT INTO jobs(uid,job,town,period,description,status,discount,created) VALUES(?,?,?,?,?,?,?,?)').run(user.id,job,town,period,description,'En attente',eligible && job===services[1].title?rate:0,today());
          const number=inserted.lastInsertRowid;
          const discount=eligible && job===services[1].title ? rate : 0;
          let notice=simulation?'simulation':'acceptée';
          try{
            const details=testMode && user.email!==recipient?.toLowerCase()
              ? ['Demande anonymisée de démonstration.',job,town]
              : [job,town,period||'Date à convenir',user.name,user.email,description,'Remise éventuelle : '+discount+' %'];
            await deliver(recipient,(testMode?'[TEST] ':'')+'Demande de devis n° '+number,details.join('\n'));
          }catch{notice='échec'}
          sql('UPDATE jobs SET notice=? WHERE id=?').run(notice,number);
        }else{
          check(user.admin,'Accès réservé.',403);
          if(path==='zone'){
            const name=field('name',80);
            check(/^\p{L}[\p{L}\p{M} ’'().-]*$/u.test(name) && typeof data.active==='boolean','Localité incorrecte.');
            sql('INSERT INTO zones VALUES(?,?) ON CONFLICT(name) DO UPDATE SET active=excluded.active').run(name,Number(data.active));
          }else if(path==='rate'){
            check(Number.isInteger(data.rate) && data.rate>=0 && data.rate<=100);
            sql('UPDATE config SET rate=?').run(data.rate);
          }else if(path==='status'){
            const transitions={'En attente':['Confirmée','Refusée'],'Confirmée':['Terminée','Annulée']};
            check(Number.isInteger(data.id));
            const job=sql('SELECT * FROM jobs WHERE id=?').get(data.id);
            check(job && transitions[job.status]?.includes(data.status),'Changement de statut impossible.');
            check(data.status!=='Terminée'||job.period<=today(),'La date de la prestation est encore à venir.');
            sql('UPDATE jobs SET status=? WHERE id=?').run(data.status,data.id);
          }else check(false);
        }
      }
      send({ok:true});
    }catch(e){
      res.statusCode=e.status||400;
      send({error:e.status?e.message:'Requête non traitée. Vérifiez vos données.'});
    }
  };
}
