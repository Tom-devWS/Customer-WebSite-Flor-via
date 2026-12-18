<script>
  import {api} from './client.js';
  export let job;
  let editing=false, rating=0, comment='', error='', busy=false;
  function edit(){
    rating=job.rating||0;
    comment=job.comment||'';
    editing=true;
    error='';
  }
  async function save(remove=false){
    if(busy || (remove && !confirm('Retirer cet avis de la page publique ?')))return;
    busy=true;error='';
    try{
      await api(remove?'remove-review':'review',{id:job.id,comment,rating});
      editing=false;
    }catch(e){error=e.message}
    finally{busy=false}
  }
</script>
<div class="review">
  {#if editing}
    <form on:submit|preventDefault={()=>save()}>
      <fieldset>
        <legend>Votre note sur 5</legend>
        {#each [1,2,3,4,5] as n}
          <button type="button" class:filled={rating>=n} aria-pressed={rating===n} aria-label={n+' sur 5'} on:click={()=>rating=n}>{rating>=n?'★':'☆'}</button>
        {/each}
      </fieldset>
      <label>Votre avis<textarea required minlength="5" maxlength="800" rows="4" bind:value={comment} placeholder="Comment se sont déroulés les travaux ?"></textarea></label>
      <p>Votre commentaire, la prestation, la note et la date seront visibles sur la page Avis. Évitez les noms, adresses et coordonnées.</p>
      <button class="btn" disabled={busy||!rating||comment.trim().length<5}>{job.rating?'Enregistrer les modifications':'Publier mon avis'}</button>
      <button type="button" class="back" on:click={()=>editing=false}>Annuler</button>
    </form>
  {:else if job.rating}
    <p role="status"><strong>Avis publié · {job.rating}/5</strong></p>
    <p>{job.comment}</p>
    <div class="filters"><button on:click={edit}>Modifier mon avis</button><button disabled={busy} on:click={()=>save(true)}>Retirer mon avis</button><a class="link" href="/avis/">Voir les avis ↗</a></div>
  {:else}
    <button class="btn" on:click={edit}>Donner mon avis</button>
  {/if}
  {#if error}<p role="alert">{error}</p>{/if}
</div>
<style>
  .review{border-top:1px solid var(--ligne);padding-top:16px}
  form{padding:0}
  fieldset{border:none;padding:0;margin:0;min-width:0}
  legend{font-weight:600;font-size:15px}
  fieldset button{width:44px;min-height:48px;font-size:30px;max-width:19%}
  .filled{color:#805509}
</style>