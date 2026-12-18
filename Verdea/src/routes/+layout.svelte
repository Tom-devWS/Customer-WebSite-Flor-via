<script>
  import '../app.css';
  import { page } from '$app/stores';
  import { afterNavigate, goto } from '$app/navigation';
  import {api,state,previousStep} from '$lib/client.js';
  let offline=false;
  async function refresh(){
    try{await api(); offline=false}catch{offline=true}
  }
  let menu = false;
  let toggle, legal;
  let depth=0, mounted=false;
  afterNavigate(({from,type,delta}) => {
    if(type==='popstate') depth=Math.max(0,depth+(delta||0));
    else if(from) depth++;
    mounted=true;
    menu=false;
    refresh();
  });
  function back(){
    if(path==='/devis/' && $previousStep) $previousStep();
    else if(depth>0) history.back();
    else goto('/');
  }
  const links = [['/', 'Accueil'], ['/prestations/', 'Prestations'], ['/galerie/', 'Galerie'], ['/avis/', 'Avis'], ['/contact/', 'Contact']];
  $: path=$page.url.pathname;
  $: title=links.find(([url])=>url===path)?.[1] || (path==='/devis/'?'Devis':$state.user?.admin?'Administration':'Mon compte');
  function dismiss(e) {
    if (menu && !e.target.closest('header')) menu = false;
  }
  function escape(e) {
    if (menu && e.key === 'Escape') { menu = false; toggle.focus(); }
  }
</script>
<svelte:window on:focus={refresh} on:keydown={escape} on:pointerdown={dismiss} on:focusin={dismiss} />
<aside>{$state.simulation?'Simulation locale · Aucun envoi':$state.testMode?'Site de démonstration · Demandes de test uniquement':'Paysagisme · Valais'}</aside>
<div class="all">
  <header>
    <div class="wrap bar">
      <a class="brand" href="/" on:click={() => menu=false}>
        <svg width="47" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 34 14 15l6 9M16 31 29 7l17 30M7 39q18-14 39-1M3 34q12-5 23 6M29 17v15m-6-5 6-6 6 6m-14 4 8-6 8 6"/>
        </svg>
        <span>Loris Müller<small>PAYSAGISME</small></span>
      </a>
      <button class="toggle" aria-expanded={menu} aria-controls="nav" bind:this={toggle} on:click={() => menu=!menu}>{menu?'Fermer ×':'Menu ☰'}</button>
      <nav id="nav" class:menu aria-label="Navigation principale">
        {#each links as [href,label]}
          <a {href} aria-current={$page.url.pathname===href?'page':undefined} on:click={() => menu=false}>{label}</a>
        {/each}
        <a href="/compte/" aria-current={$page.url.pathname==='/compte/'?'page':undefined} on:click={()=>menu=false}>{$state.user?.admin?'Administration':'Mon compte'}</a>
      </nav>
      <a class="btn quote" href="/devis/" on:click={() => menu=false}>Devis ↗</a>
    </div>
  </header>
  {#if offline}<div role="alert">Service des comptes indisponible. Réessayez dans quelques instants.</div>{/if}
  <main>
    {#if path!=='/'}
      <div class="wrap trail">
        <button class="return" on:click={back}>← Retour</button>
        <nav aria-label="Fil d’Ariane" class="crumbs">
          <a href="/">Accueil</a>
          {#if path==='/devis/' && mounted && $page.url.searchParams.has('service')}
            <span aria-hidden="true">›</span><a href={'/prestations/?service='+encodeURIComponent($page.url.searchParams.get('service'))}>Prestations</a>
          {/if}
          <span aria-hidden="true">›</span><span aria-current="page">{title}</span>
        </nav>
      </div>
    {/if}
    <slot />
  </main>
  <footer>
    <div class="wrap">
      <div class="foot">
        <div><h3>Loris Müller Paysagisme</h3>Sierre &amp; Vercorin · Valais</div>
        <div><a href="/prestations/">Prestations</a><a href="/galerie/">Galerie</a><a href="/avis/">Avis clients</a></div>
        <div><a href="/contact/">Contact</a><a href="/devis/">Demander un devis ↗</a></div>
      </div>
      <div class="row fine"><button on:click={() => legal.showModal()}>Mentions légales et confidentialité</button><a href="#haut">Retour en haut ↑</a></div>
    </div>
  </footer>
</div>
<dialog bind:this={legal} aria-labelledby="legal">
  <div class="row"><small>MAQUETTE PRIVÉE</small><button class="close" aria-label="Fermer" on:click={() => legal.close()}>×</button></div>
  <h2 id="legal">Mentions légales et confidentialité</h2>
  <p>Cette démonstration présente Loris Müller Paysagisme, Sierre et Vercorin. Les photos et coordonnées proviennent de mueller-paysagiste.ch. L’identité de l’éditeur, son adresse et les informations d’entreprise restent à valider avant publication.</p>
  <p>Les comptes et les demandes enregistrées sont conservés dans une base locale sur le serveur de démonstration. Le gestionnaire peut consulter les demandes et les coordonnées. Les envois de codes et notifications passent par Resend lorsque les e-mails sont activés. En mode test, les demandes des autres comptes sont limitées au type de prestation et à la localité pour la notification. Un cookie de session permet de rester connecté pendant huit heures au maximum. Un simple téléchargement ne transmet pas le brouillon. Le fichier téléchargé reste sur votre appareil. Un avis publié affiche le type de prestation, la note, la date et le commentaire aux visiteurs de la maquette. Vous pouvez le modifier ou le retirer depuis votre compte. Aucun outil de suivi publicitaire ou de mesure d’audience n’est intégré.</p>
  <p>L’affichage de la carte ou l’ouverture du lien Google Maps transmet des données de connexion à Google. Les liens de contact ouvrent votre application de téléphone ou de messagerie.</p>
</dialog>
