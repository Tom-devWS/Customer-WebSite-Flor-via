<script>
  import Review from '$lib/Review.svelte';
  import {state,api} from '$lib/client.js';
  import Auth from '$lib/Auth.svelte';
  let name='',rate,notice='',error='',busy=false,filter='Toutes';
  $: user=$state.user;
  $: jobs=$state.jobs.filter(j=>filter==='Toutes'||j.status===filter);
  const date=s=>s?s.split('-').reverse().join('.'):'À convenir';
  const actions={'En attente':['Confirmée','Refusée'],'Confirmée':['Terminée','Annulée']};
  const labels={'Confirmée':'Confirmer','Refusée':'Refuser','Terminée':'Marquer terminée','Annulée':'Annuler'};
  async function update(path,data){
    if(busy)return;
    busy=true;error='';notice='';
    try{
      await api(path,data);
      if(path==='zone')name='';
      if(path==='rate')rate=undefined;
      if(path==='logout'){filter='Toutes';rate=undefined;name=''}
      else notice='Modifications enregistrées.';
    }catch(e){error=e.message}
    finally{busy=false}
  }
</script>
<svelte:head><title>Mon compte et mes réservations | Loris Müller Paysagisme</title></svelte:head>
<div class="wrap">
  {#if !user}
    <section class="block cols">
      <div><small>ESPACE CLIENT</small><h1 class="page-title">Mon compte</h1>
        <p>Retrouvez vos demandes en attente, vos interventions confirmées et vos avantages pour l’entretien des haies.</p>
        <p class="muted">{$state.simulation?'Simulation locale. Le code de vérification apparaît dans le terminal.':'Utilisez une adresse accessible pour recevoir le code de vérification.'}</p>
        <img class="wide desktop" src="/images/mini-19.jpg" alt="Haie taillée en bord de route"/>
      </div>
      <Auth setup />
    </section>
  {:else}
    <section class="block">
      <small>{user.admin?'ADMINISTRATION':'ESPACE CLIENT'}</small>
      <h1 class="page-title">{user.admin?'Gestion des interventions':'Mes réservations'}</h1>
      <div class="row account"><span>{user.name} · {user.email}</span><button class="back" on:click={()=>update('logout',{})}>Déconnexion</button></div>
      {#if user.admin}
        <div class="settings">
          <form on:submit|preventDefault={()=>update('zone',{name,active:false})}>
            <h3>Zones d’intervention</h3>
            {#each $state.zones as z}
              <div class="row account"><span>{z.name} · {z.active?'Ouverte':'À venir'}</span><button type="button" class="back" on:click={()=>update('zone',{name:z.name,active:!z.active})}>{z.active?'Suspendre':'Activer'}</button></div>
            {/each}
            <label>Nouvelle localité<input required maxlength="80" bind:value={name}/></label>
            <button class="btn" disabled={busy||$state.zones.some(z=>z.name.toLowerCase()===name.trim().toLowerCase())}>Ajouter aux zones à venir</button>
          </form>
          <form on:submit|preventDefault={()=>update('rate',{rate})}>
            <h3>Fidélité haies</h3>
            <p>Remise actuelle de {$state.rate} %. Elle s’applique aux nouvelles demandes de taille après une première taille terminée sur ce compte. Les demandes existantes conservent leur taux.</p>
            <label>Nouvelle remise en % (0 pour désactiver)<input required type="number" min="0" max="100" step="1" bind:value={rate}/></label>
            <button disabled={busy} class="btn">Enregistrer la remise</button>
          </form>
        </div>
      {:else}
        {#if $state.rate}
          <p class="benefit">{$state.eligible?'Votre prochaine taille de haies bénéficie de '+$state.rate+' % de remise.':'Après une première taille de haies terminée, bénéficiez de '+$state.rate+' % sur les suivantes.'}</p>
        {/if}
        <a class="btn" href="/devis/">Nouvelle demande ↗</a>
      {/if}
      <h2>Demandes ({$state.jobs.length})</h2>
      <div class="filters">
        {#each ['Toutes','En attente','Confirmée','Terminée','Refusée','Annulée'] as item}
          <button aria-pressed={filter===item} on:click={()=>filter=item}>{item}</button>
        {/each}
        <button on:click={()=>api().catch(e=>error=e.message)}>Actualiser ↻</button>
      </div>
      {#each jobs as j (j.id)}
        <article class="benefit">
          <div class="row account"><small>N° {j.id} · {date(j.created)}</small><strong>{j.status}</strong></div>
          <h3>{j.job} · {j.town}</h3>
          {#if user.admin}<p>{j.name} · {j.email}</p>{/if}
          <p>Date souhaitée · {date(j.period)}</p><p>{j.description}</p>
          {#if j.notice}
            <p class="muted">{j.notice==='échec'?'Demande enregistrée. La notification par e-mail a échoué.':j.notice==='simulation'?'Simulation locale. Aucun message envoyé.':'Notification acceptée par le service e-mail.'}</p>
          {/if}
          {#if j.discount}<p><strong>Remise fidélité de {j.discount} % à appliquer au devis</strong></p>{/if}
          {#if !user.admin && j.status==='Terminée'}
            <Review job={j} />
          {/if}
          {#if user.admin}
            <div class="filters">{#each actions[j.status]||[] as status}
              <button disabled={busy} on:click={()=>{if(confirm(labels[status]+' la demande n° '+j.id+' ?'))update('status',{id:j.id,status})}}>{labels[status]}</button>
            {/each}</div>
          {/if}
        </article>
      {:else}<p>Aucune demande dans cette sélection.</p>{/each}
    </section>
  {/if}
  {#if notice||error}<p class="feedback" role="status">{error||notice}<button aria-label="Fermer" on:click={()=>{error='';notice=''}}>×</button></p>{/if}
</div>
<style>
  .settings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin:16px 0 38px}
  form{align-content:start}
  h3{margin:6px 0}
  .account{flex-wrap:wrap;gap:6px;overflow-wrap:anywhere}
  .feedback{position:sticky;bottom:10px;background:var(--vert);color:white;padding:13px 20px;border-radius:14px;display:flex;justify-content:space-between;gap:18px}
  .feedback button{width:44px;font-size:24px}
  @media(max-width:760px){.settings{grid-template-columns:1fr}}
</style>