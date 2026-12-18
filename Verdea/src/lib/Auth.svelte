<script>
  import {api} from './client.js';
  export let setup=false;
  let challenge='', otp='', simulated=false;
  let mode='login', email='', name='', password='', code='', error='', busy=false;
  async function submit(){
    if(busy)return;
    busy=true;error='';
    try{
      if(challenge)await api('verify',{challenge,otp});
      else{
        const result=await api(mode,{email,name,password,code});
        if(result.challenge){
          challenge=result.challenge;simulated=result.simulation;password='';code='';otp='';
        }
      }
    }
    catch(e){error=e.message}
    finally{busy=false}
  }
</script>
<form on:submit|preventDefault={submit}>
  {#if challenge}
    <h3>Vérifiez votre adresse</h3>
    <p>{simulated?'Simulation locale. Le code est affiché dans le terminal. Aucun e-mail envoyé.':'Consultez la boîte de '+email+' et les courriers indésirables.'}</p>
    <label>Code à six chiffres<input required autocomplete="one-time-code" inputmode="numeric" pattern={'[0-9]{6}'} maxlength="6" bind:value={otp}/></label>
    <p>Valable 10 minutes. Pour un nouveau code, recommencez après une minute.</p>
    {#if error}<p role="alert">{error}</p>{/if}
    <button class="btn" disabled={busy||otp.length!==6}>Vérifier mon adresse</button>
    <button type="button" class="back" on:click={()=>{challenge='';error=''}}>Recommencer</button>
  {:else}
  <div class="filters">
    <button type="button" aria-pressed={mode==='login'} on:click={()=>{mode='login';error=''}}>Connexion</button>
    <button type="button" aria-pressed={mode==='register'} on:click={()=>{mode='register';error=''}}>Créer un compte</button>
  </div>
  {#if mode!=='login'}<label>Nom<input required maxlength="80" autocomplete="name" bind:value={name}/></label>{/if}
  <label>E-mail<input type="email" required maxlength="160" autocomplete="username" bind:value={email}/></label>
  <label>Mot de passe (12 caractères minimum)<input type="password" minlength="12" maxlength="128" required autocomplete={mode==='login'?'current-password':'new-password'} bind:value={password}/></label>
  {#if mode==='admin'}<label>Code unique d’activation administrateur<input required autocomplete="off" bind:value={code}/></label>{/if}
  {#if error}<p role="alert">{error}</p>{/if}
  <button class="btn" disabled={busy}>{mode==='login'?'Se connecter':mode==='admin'?'Activer le compte admin':'Créer mon compte'}</button>
  {#if setup && mode!=='admin'}<button type="button" class="back" on:click={()=>{mode='admin';error=''}}>Première activation administrateur</button>{/if}
  {/if}
</form>