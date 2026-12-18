<script>
  import {state} from '$lib/client.js';
  let category='', order='recent';
  $: reviews=$state.reviews||[];
  $: categories=[...new Set(reviews.map(r=>r.job))];
  $: if(category && !categories.includes(category)) category='';
  $: visible=reviews.filter(r=>!category||category===r.job).sort((a,b)=>order==='best'?b.rating-a.rating:order==='low'?a.rating-b.rating:0);
  $: average=reviews.length?(reviews.reduce((n,r)=>n+r.rating,0)/reviews.length).toFixed(1).replace('.',','):'';
  const date=s=>new Date(s+'T12:00:00').toLocaleDateString('fr-CH',{day:'numeric',month:'long',year:'numeric'});
</script>
<svelte:head><title>Avis clients sur les travaux réalisés | Loris Müller</title></svelte:head>
<div class="wrap">
  <section class="block">
    <div class="lead">
      <div>
        <small>PROJETS TERMINÉS</small>
        <h1 class="page-title">Les avis de nos clients</h1>
        {#if reviews.length}
          <div class="score"><strong>{average} / 5</strong><span> ★　{reviews.length} avis</span></div>
        {/if}
        <p>Après les travaux, chaque client peut partager son expérience depuis la rubrique « Mes réservations ».</p>
        <a class="btn" href="/compte/">Retrouver mes interventions ↗</a>
      </div>
      <img src="/images/mini-14.jpg" alt="Arrosage du gazon le long d’une terrasse" />
    </div>
    {#if reviews.length}
      <div class="tools">
        <label>Prestation<select bind:value={category}><option value="">Toutes les prestations</option>
          {#each categories as name}<option value={name}>{name}</option>{/each}
        </select></label>
        <label>Trier par<select bind:value={order}><option value="recent">Plus récents</option><option value="best">Meilleures notes</option><option value="low">Notes les plus basses</option></select></label>
      </div>
      <div class="list">
        {#each visible as r}
          <article>
            <div class="row"><span class="stars" aria-label={r.rating+' sur 5'}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span><time datetime={r.created}>{date(r.created)}</time></div>
            <h2>{r.job}</h2><p>{r.comment}</p>
          </article>
        {/each}
      </div>
    {:else if $state.reviews}
      <div class="empty">
        <h2>Pas encore d’avis</h2>
        <p>En attendant les premiers retours, découvrez les jardins, terrasses et arbres en images.</p>
        <a class="link" href="/galerie/">Explorer la galerie ↗</a>
      </div>
    {:else}<p role="status">Avis en attente de connexion au serveur local.</p>{/if}
  </section>
</div>
<style>
  .lead,.tools,.list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
  .lead{align-items:center;gap:5%;margin-bottom:42px}
  .lead img{width:100%;aspect-ratio:1.65;object-fit:cover;border-radius:90px 16px 16px 16px}
  .score{display:flex;align-items:center;gap:16px}
  .score strong{font:34px Georgia}
  .tools{margin:20px 0}
  .tools label{min-width:0}
  article,.empty{border-radius:18px;padding:clamp(18px,3vw,36px);background:#e4ecdd}
  article p{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}
  .stars{font-size:21px;letter-spacing:2px;color:#79510a}
  time{font-size:14px}
  .row{flex-wrap:wrap;gap:5px}
  h2{font-size:30px;letter-spacing:-.03em;margin:12px 0}
  @media(max-width:760px){
    .lead,.tools,.list{grid-template-columns:minmax(0,1fr);gap:16px}
    .lead img{aspect-ratio:2.3}
    .lead{margin-bottom:24px}
  }
</style>