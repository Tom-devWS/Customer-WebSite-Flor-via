<script>
  import {state} from './client.js';
  let selected='', loaded=false, satellite=true;
  $: zones=$state.zones;
  $: location=selected||zones[0]?.name||'Sierre';
  $: query=encodeURIComponent(location+', Valais, Suisse');
  $: source='https://www.google.com/maps?q='+query+'&hl=fr&z=13&t='+(satellite?'h':'m')+'&output=embed';
</script>
<section class="zone block">
  <div>
    <small>ZONE D’INTERVENTION</small>
    <h2>Dans votre région</h2>
    <p>Choisissez une localité pour la situer sur Google Maps.</p>
    {#each [1,0] as active}
      {#if zones.some(z=>z.active===active)}
        <h3>{active?'Zones ouvertes':'Prochainement'}</h3>
        <div class="filters">
          {#each zones.filter(z=>z.active===active) as z}
            <button aria-pressed={location===z.name} on:click={()=>selected=z.name}>{z.name}</button>
          {/each}
        </div>
      {/if}
    {/each}
    <a class="link" href="/contact/#coordonnees">Vérifier une autre adresse ↗</a>
  </div>
  <div>
    {#if loaded}
      <iframe title={'Google Maps · '+location} src={source} referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      <div class="filters"><button aria-pressed={satellite} on:click={()=>satellite=true}>Satellite</button><button aria-pressed={!satellite} on:click={()=>satellite=false}>Plan</button></div>
    {:else}
      <div class="cover-map">
        <small>GOOGLE MAPS · VUE SATELLITE</small>
        <h3>{location}</h3>
        <p>Afficher la carte transmet votre adresse IP à Google.</p>
        <button class="btn" on:click={()=>loaded=true}>Afficher la carte</button>
      </div>
    {/if}
    <a class="link" href={'https://www.google.com/maps?q='+query+'&z=13&t='+(satellite?'h':'m')} target="_blank" rel="noreferrer">Ouvrir {location} dans Google Maps ↗</a>
  </div>
</section>
<style>
.zone{display:grid;grid-template-columns:1fr 1.36fr;gap:5%;align-items:center;overflow-wrap:anywhere}
.zone>div{min-width:0}
iframe,.cover-map{display:block;width:100%;height:390px;border:0;border-radius:18px;margin-bottom:12px}
.cover-map{background:linear-gradient(#102e22a1,#0f281ee8),url('/images/mini-17.jpg') center/cover;color:white;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px}
.cover-map .btn{background:var(--champ);color:var(--vert)}
.cover-map p{font-size:15px}
h3{margin:15px 0 12px;font-size:25px}
@media(max-width:760px){.zone{grid-template-columns:minmax(0,1fr);gap:15px}iframe,.cover-map{height:330px}}
</style>