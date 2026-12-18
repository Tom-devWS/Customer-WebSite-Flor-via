<script>
  import {state} from '$lib/client.js';
  import { photos } from '$lib/photos.js';
  import { services } from '$lib/services.js';
  import Zone from '$lib/Zone.svelte';
  const photo = id => photos.find(p => p.id===id);
  const slides = [17,4,14].map(photo);
  let current = 0;
  const examples = ['Pelouses, massifs et potagers','Haies et arbustes d’ornement','Taille et abattage','Branches, résidus et paillage'];
  const faq = [
    ['Que faut-il préciser pour un devis ?', 'Indiquez la localité, le type de travaux et les dimensions approximatives. Un portail étroit, des escaliers ou une forte pente peuvent changer la façon d’accéder au jardin.'],
    ['Puis-je demander un entretien régulier ?', 'Choisissez « Entretien du jardin » et indiquez la fréquence souhaitée. Les dates sont à convenir avec Loris.'],
    ['Que deviennent les branches après la taille ?', 'Précisez si vous souhaitez garder le bois sur place ou discuter de son évacuation lors du devis.'],
    ['Dois-je déjà connaître la date des travaux ?', 'La date est facultative. Vous pouvez indiquer une saison ou une période dans la description du projet.']
  ];
</script>
<svelte:head><title>Jardinier et bûcheron à Sierre et Vercorin | Loris Müller</title></svelte:head>
<div class="wrap">
  <section class="hero">
    <div class="intro">
      <small>VALAIS　/　SIERRE &amp; VERCORIN</small>
      <h1>Jardinier<br /><i>&amp; bûcheron</i></h1>
      <p>De la tonte du jardin à la taille des arbres, Loris Müller entretient vos extérieurs à Sierre et à Vercorin.</p>
      <div class="actions"><a class="btn" href="/devis/">Demander un devis ↗</a><a class="link" href="#services">Prestations ↓</a></div>
    </div>
    <div class="cover">
      <img fetchpriority="high" src={'/images/chantier-'+slides[current].id+'.jpg'} alt={slides[current].alt} />
      <div class="controls">
        <span aria-live="polite">0{current+1}　/　03</span>
        <button aria-label="Photo précédente" on:click={()=>current=(current+2)%3}>←</button>
        <button aria-label="Photo suivante" on:click={()=>current=(current+1)%3}>→</button>
      </div>
    </div>
  </section>
  <section class="block" id="services">
    <small>PRESTATIONS</small><h2>Du jardin aux arbres</h2>
    <div class="cards">
      {#each services as item,i}
        <a href={'/prestations/?service='+item.slug}>
          <div class="crop"><img loading="lazy" src={'/images/mini-'+[14,18,4,2][i]+'.jpg'} alt={photo([14,18,4,2][i]).alt} /></div>
          <h3>{item.title} ↗</h3><span>{examples[i]}</span>
        </a>
      {/each}
    </div>
  </section>
  <section class="about">
    <img loading="lazy" src="/images/mini-8.jpg" alt={photo(8).alt} />
    <div><small>À PROPOS</small><h2>Loris Müller</h2>
      <p>Un talus à planter, une haie en surplomb ou un arbre près d’un chalet demandent chacun une approche différente.</p>
      <p>Jardinier et bûcheron en Valais, Loris Müller intervient aussi bien au sol que dans les arbres. Pour préparer votre projet, décrivez-lui votre terrain et les accès disponibles.</p>
      <a class="link" href="/contact/">Contacter Loris ↗</a>
    </div>
  </section>
  <section class="block">
    <small>GALERIE</small><h2>Sur les chantiers</h2>
    <div class="preview">
      {#each [11,1,12,15,19,13].map(photo) as p}
        <a class="crop" href={'/galerie/#photo-'+p.id}><img loading="lazy" src={'/images/mini-'+p.id+'.jpg'} alt={p.alt}/><span>{p.title} ↗</span></a>
      {/each}
    </div>
    <a class="link" href="/galerie/">Voir les {photos.length} photos ↗</a>
    <a class="link" style="margin-left:16px" href="/avis/">Avis clients ↗</a>
  </section>
  {#if $state.rate}
    <section class="call"><div><small>AVANTAGE FIDÉLITÉ</small><h2>Vos haies repoussent ?</h2><p>Après une taille terminée sur votre compte, profitez de {$state.rate} % de remise sur les prochaines tailles de haies.</p></div><a class="btn" href="/compte/">Mon compte ↗</a></section>
  {/if}
  <Zone />
  <section class="block cols">
    <div><small>QUESTIONS FRÉQUENTES</small><h2>Avant les travaux</h2></div>
    <div>{#each faq as [q,a]}<details name="faq"><summary>{q}</summary><p>{a}</p></details>{/each}</div>
  </section>
  <section class="call"><h2>Parlons de votre jardin</h2><a class="btn" href="/contact/">Prendre contact ↗</a></section>
</div>