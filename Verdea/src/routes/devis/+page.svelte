<script context="module">
  // Seul un identifiant opaque est confié à l’historique SvelteKit.
  let lastDraft;
</script>
<script>
  import {api,state,previousStep} from '$lib/client.js';
  import Auth from '$lib/Auth.svelte';
  import {goto} from '$app/navigation';
  let saving=false,problem='';
  $: user=$state.user;
  $: if(user){client=user.name;email=user.email}
  async function book(){
    if(saving)return;
    saving=true;problem='';
    try{
      await api('book',{job,town,period,description});
      sent=true;lastDraft=null;
      dialog.close();
      await goto('/compte/');
    }catch(e){problem=e.message}
    finally{saving=false}
  }
  import { onMount, onDestroy } from 'svelte';
  import { services } from '$lib/services.js';
  let step = 1;
  onDestroy(()=>previousStep.set(null));
  let heading;
  const steps = ['Prestation et lieu','Travaux souhaités','Coordonnées'];
  function change(n) {
    step = n;
    previousStep.set(n>1 ? ()=>change(step-1) : null);
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start'});
  }
  let job = '';
  let place = '';
  let period = '';
  let description = '';
  let client = '';
  let email = '';
  let sent=false;
  export const snapshot={
    capture(){
      if(sent || !(job||place||period||description||client||email))return null;
      const key=crypto.randomUUID();
      lastDraft={key,owner:user?.id,job,place,period,description,client,email,step};
      return key;
    },
    restore(key){
      if(!key || lastDraft?.key!==key || lastDraft.owner!==user?.id)return;
      ({job,place,period,description,client,email,step}=lastDraft);
      previousStep.set(step>1 ? ()=>change(step-1) : null);
    }
  };
  let draft = '';
  let dialog;
  $: towns=$state.zones.filter(z=>z.active).map(z=>z.name);
  let expanded = false;
  let cursor = -1;
  let touched = false;
  let townInput;
  let calendar;
  let today = '';

  const normalize = value => value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  import { emailPattern } from '$lib/email.js';
  $: matches = towns.filter(town => normalize(town).includes(normalize(place)));
  $: town = towns.find(t => normalize(t) === normalize(place));
  $: validEmail = emailPattern.test(email) && email.split('@')[0].length <= 64;
  $: validDate = (!period || period >= today) && !calendar?.validity.badInput;
  $: ready = Boolean(job && town && validDate && description.trim() && client.trim() && validEmail);
  function choose(item) {
    place = item;
    expanded = false;
    cursor = -1;
  }
  function navigate(event) {
    if (event.key === 'Escape') {
      expanded = false;
      cursor = -1;
    } else if (matches.length && ['ArrowDown','ArrowUp'].includes(event.key)) {
      event.preventDefault();
      expanded = true;
      cursor = event.key === 'ArrowDown' ? (cursor + 1) % matches.length
        : (cursor <= 0 ? matches.length - 1 : cursor - 1);
    } else if (event.key === 'Enter' && expanded && matches.length) {
      event.preventDefault();
      if (cursor >= 0 || matches.length === 1) choose(matches[Math.max(cursor, 0)]);
    }
  }
  function localDay() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  }
  onMount(() => {
    today = localDay();
    const slug = new URLSearchParams(window.location.search).get('service');
    if(!job) job = services.find(item => item.slug === slug)?.title ?? '';
  });
  function review(event) {
    event.preventDefault();
    if(step < 3) return;
    today = localDay();
    if (!ready || (period && period < today) || !event.currentTarget.reportValidity()) return;
    draft = [
      'Bonjour Monsieur Müller,', '',
      'Je souhaiterais un devis pour les travaux suivants.',
      job + ' à ' + town,
      'Date souhaitée : ' + (period ? period.split('-').reverse().join('.') : 'à convenir'),
      '', description.trim(), '', 'Merci et meilleures salutations,',
      client.trim(), email.trim()
    ].join('\n');
    problem='';dialog.showModal();
  }
  function download() {
    const link = document.createElement('a');
    link.download = 'Demande_de_devis.txt';
    link.href = URL.createObjectURL(new Blob([draft], {type:'text/plain;charset=utf-8'}));
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }
</script>
<svelte:head><title>Devis de jardinage à Sierre et Vercorin | Loris Müller</title></svelte:head>
<section class="dark">
  <div class="wrap cols">
    <div>
      <small>DEMANDE DE DEVIS</small>
      <h1 class="page-title">Votre projet</h1>
      <p>Connectez-vous pour suivre une demande ou téléchargez un brouillon sans compte.</p>
      <p>{$state.simulation?'Simulation locale sans envoi de mail.':$state.testMode?'Démonstration. Utilisez des travaux fictifs. Les notifications vont à une boîte de test.':'Une notification est envoyée au gestionnaire lors de l’enregistrement.'}</p>
      <img class="wide desktop" src="/images/mini-17.jpg" alt="Jardin près d’un chalet en Valais" />
    </div>
    <div>
    {#if !user}<details><summary>Connexion ou création de compte</summary><Auth /></details>{/if}
    <form autocomplete="off" on:submit={review}>
      <h2 class="step" tabindex="-1" bind:this={heading}><small>ÉTAPE {step} SUR 3</small>{steps[step-1]}</h2>
      <div class="progress" aria-hidden="true">{#each steps as _,i}<span class:done={i<step}></span>{/each}</div>
      <div class="fields" hidden={step!==1}>
      <label>Prestation
        <select required bind:value={job}>
          <option disabled value="">Choisir une prestation</option>
          {#each services as item}<option value={item.title}>{item.title}</option>{/each}
          <option>Plusieurs travaux ou autre demande</option>
        </select>
      </label>
      <div class="pair">
        <div class="town">
          <label for="town">Commune</label>
          <div class="picker">
            <input id="town" required maxlength="80" placeholder="Ex. Sierre" autocomplete="off"
              bind:this={townInput} bind:value={place} role="combobox" aria-autocomplete="list"
              aria-expanded={expanded && matches.length > 0} aria-controls="towns"
              aria-activedescendant={expanded && cursor >= 0 ? 'town-' + cursor : undefined}
              aria-describedby="town-help" aria-invalid={Boolean(!town && (touched || place) && !expanded)}
              on:focus={() => { expanded = true; cursor = -1; }}
              on:click={() => expanded = true}
              on:input={() => { expanded = true; cursor = -1; }}
              on:keydown={navigate}
              on:blur={() => { touched = true; expanded = false; if (town) choose(town); }} />
            <div id="towns" role="listbox" aria-label="Localités desservies" hidden={!expanded || !matches.length}>
              {#each matches as item, i}
                <button id={'town-' + i} role="option" type="button" tabindex="-1"
                  aria-selected={cursor === i} on:mousedown|preventDefault
                  on:click={() => { townInput.focus(); choose(item); }}>{item}</button>
              {/each}
            </div>
          </div>
          <span class="hint" id="town-help" aria-live="polite">
            {#if !matches.length || (touched && !town && !expanded)}Choisissez une localité ouverte.
            {:else}{towns.join(' · ')||'Aucune zone ouverte'}{/if}
          </span>
        </div>
        <label>Date souhaitée
          <input type="date" min={today} bind:this={calendar} bind:value={period}
            on:click={() => { try { calendar.showPicker?.(); } catch { /* Sélecteur natif */ } }} />
          <span class="hint">{validDate ? 'Facultative' : 'Choisissez une date complète à partir d’aujourd’hui.'}</span>
        </label>
      </div>
      <button type="button" class="btn" disabled={!job || !town || !validDate} on:click={()=>change(2)}>Continuer →</button>
      </div>
      <div class="fields" hidden={step!==2}>
      <p>{job} · {town}</p>
      <label>Votre projet
        <textarea rows="4" maxlength="1500" required bind:value={description}
          on:input={e => e.currentTarget.setCustomValidity(e.currentTarget.value.trim() ? '' : 'Précisez les travaux souhaités.')}
          placeholder="Travaux souhaités, dimensions approximatives, accès au terrain…"></textarea>
      </label>
      <button type="button" class="btn" disabled={!description.trim()} on:click={()=>change(3)}>Continuer →</button>
      </div>
      <div class="fields" hidden={step!==3}>
      <p>{job} · {town}</p>
      <div class="pair">
        <label>Nom<input required maxlength="80" readonly={!!user} placeholder="Ex. Alex Exemple" pattern={'.*\\S.*'} bind:value={client} /></label>
        <div>
          <label for="email">E-mail</label>
          <input readonly={!!user} id="email" type="email" required maxlength="160" placeholder="alex@exemple.ch"
            bind:value={email} aria-invalid={Boolean(email && !validEmail)} aria-describedby="email-help" />
          <span id="email-help" class="hint" aria-live="polite">{email && !validEmail ? 'Format attendu : nom@exemple.ch' : ''}</span>
        </div>
      </div>
      <button class="btn" type="submit" disabled={!ready}>Relire ma demande　↗</button>
      </div>
      {#if step>1}<button type="button" class="back" on:click={()=>change(step-1)}>← Étape précédente</button>{/if}
      {#if !ready}<p>Remplissez tous les champs obligatoires. Seule la date est facultative.</p>{/if}
    </form>
    </div>
  </div>
</section>
<dialog id="result" bind:this={dialog} aria-labelledby="title">
  <div class="row">
    <small>RÉCAPITULATIF</small>
    <button class="close" aria-label="Fermer" on:click={() => dialog.close()}>×</button>
  </div>
  <h3 id="title">Votre demande de devis</h3>
  <pre>{draft}</pre>
  {#if user && !user.admin}
    {#if $state.eligible && $state.rate && job===services[1].title}<p>Remise fidélité de {$state.rate} % sur cette taille de haies.</p>{/if}
    <p>La demande sera visible dans l’espace administrateur. La date reste à confirmer.</p>
    <button class="btn" disabled={saving} on:click={book}>Enregistrer ma demande</button>
    {#if problem}<p role="alert">{problem}</p>{/if}
  {:else}
    <p>Pour enregistrer la demande, utilisez un compte client depuis le haut du formulaire.</p>
  {/if}
  <p>Téléchargement local. Le fichier téléchargé contiendra les données saisies.</p>
  <button class="btn" on:click={download}>Télécharger le brouillon</button>
  <button on:click={() => dialog.close()}>Modifier</button>
</dialog>

<style>
  input[aria-invalid="true"] + .hint { color:#642011 }
  .pair > div { min-width: 0 }
  .picker { position: relative }
  #towns { position: absolute; z-index: 3; top: calc(100% + 4px); width: 100%; background: var(--champ);
    color: #15342f; border-radius: 4px; box-shadow: 0 8px 24px #0003; overflow: hidden }
  #towns button { display: block; width: 100%; text-align: left; padding: 12px }
  #towns button:hover, #towns button[aria-selected="true"] { background: var(--vert); color:white }
  .hint { display: block; color: var(--secondaire); font-size: 13px; font-weight: normal; margin-top: 5px }
  input[aria-invalid="true"], input[type="date"]:invalid { outline: 2px solid #882b1c }
  input[type="date"] { min-height: 48px; appearance: auto }
  form .btn:disabled { color: var(--champ); background: #4c5349; cursor: not-allowed }
</style>
