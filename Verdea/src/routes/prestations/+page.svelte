<script>
  import { services } from '$lib/services.js';
  import { onMount } from 'svelte';
  import { photos } from '$lib/photos.js';
  let selected = 0;
  onMount(() => {
    const slug = new URLSearchParams(location.search).get('service');
    selected = Math.max(0, services.findIndex(s=>s.slug===slug));
  });
  const images = [13, 19, 4, 2].map(id => photos.find(p => p.id === id));
  const work = ['Tonte et remise en état des pelouses, désherbage et soin des massifs.', 'Taille de formation ou entretien d’une haie existante, en limite de propriété ou le long d’un passage.', 'Taille de branches, entretien de la couronne ou étude d’un abattage selon la situation.', 'Gestion du bois de coupe et des résidus après la taille des arbres ou des haies.'];
  function closeOthers(event) {
    const active = event.currentTarget;
    if (!active.open) return;
    for (const panel of active.parentElement.querySelectorAll('details[open]')) {
      if (panel !== active) panel.open = false;
    }
  }
</script>
<svelte:head><title>Prestations de jardinage et bûcheronnage | Loris Müller</title></svelte:head>
<div class="wrap">
  <section class="block cols">
    <div>
      <small>PRESTATIONS</small>
      <h1 class="page-title">Du jardin<br />aux arbres</h1>
      <p class="muted">Exemples de prestations à confirmer avec l’entreprise avant publication.</p>
      <a class="link" href="/galerie/">Voir la galerie ↗</a>
    </div>
    <div>
      {#each services as service, i}
        <details name="prestations" open={i === selected} on:toggle={closeOthers}>
          <summary><small>0{i+1}</small>{service.title}</summary>
          <img class="wide" src={'/images/mini-'+images[i].id+'.jpg'} alt={images[i].alt} />
          <p>{work[i]}</p>
          <p class="muted">{service.description.replace('Tonte, désherbage et entretien des massifs. ', '')}</p>
          <a href={'/devis/?service=' + service.slug}>Choisir cette prestation ↗</a>
        </details>
      {/each}
    </div>
  </section>
</div>
