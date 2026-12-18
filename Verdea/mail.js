import {existsSync} from 'node:fs';
import {emailPattern} from './src/lib/email.js';
const config=new URL('./.env',import.meta.url);
if(existsSync(config)) process.loadEnvFile(config);
const env=process.env;
export const publicOrigin=env.SITE_ORIGIN || '';
export const testMode=env.MAIL_MODE==='test';
export const recipient=testMode ? env.TEST_TO : env.MAIL_MODE==='live' ? env.BOOKING_TO : '';
export const configured=Boolean(env.RESEND_API_KEY && emailPattern.test(env.MAIL_FROM||'') && emailPattern.test(recipient||''));
export const simulation=!publicOrigin && !env.RESEND_API_KEY && !env.PORT && env.NODE_ENV!=='production';
if(publicOrigin){
  const url=new URL(publicOrigin);
  if (url.protocol !== 'https:')
    throw Error('SITE_ORIGIN : HTTPS obligatoire');

  if (url.origin !== publicOrigin)
    throw Error('SITE_ORIGIN : format incorrect');

  if (!env.LM_DATA)
    throw Error('LM_DATA manquant');

  if (!env.RESEND_API_KEY)
    throw Error('RESEND_API_KEY manquante');

  if (!emailPattern.test(env.MAIL_FROM || ''))
    throw Error('MAIL_FROM invalide');

  if (!emailPattern.test(recipient || ''))
    throw Error('Destinataire invalide : verifier MAIL_MODE et TEST_TO');
}
export async function deliver(to,subject,text){
  if(simulation){
    if(subject.includes('Vérification'))console.log('[SIMULATION] '+text);
    else console.log('[SIMULATION] Notification de devis non envoyée.');
    return;
  }
  if(!configured) throw Error('Configuration e-mail incomplète.');
  const response=await fetch('https://api.resend.com/emails',{
    method:'POST',signal:AbortSignal.timeout(10000),
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({from:env.MAIL_FROM,to:[to],subject,text})
  });
  if(!response.ok || !(await response.json()).id) throw Error('Envoi non accepté.');
}
