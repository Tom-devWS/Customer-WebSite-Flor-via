<script>
  import { photos } from '$lib/photos.js';
  const groups = { Toutes: [], Jardins: [15,12,14,13], Arbres: [17,4,1,3,8,6], Haies: [18,7,5,16,19], Aménagements: [11,9,0,20,21,10,2] };
  let filter = 'Toutes';
  $: list = filter === 'Toutes' ? photos : photos.filter(p=>groups[filter].includes(p.id));
  let start;
  function swipe(event) {
    if(!start) return;
    const t = event.changedTouches[0];
    const dx = t.clientX-start.clientX;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(t.clientY-start.clientY)) move(dx<0?1:-1);
    start = null;
  }
  let viewed = false;
  let dialog;
  let index = 0;
  function move(delta) {
    index = (index + delta + list.length) % list.length;
  }
  function keydown(event) {
    if (!dialog?.open) return;
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  }
</script>
<svelte:head><title>Galerie de jardins et travaux forestiers | Loris Müller</title></svelte:head>
<svelte:window on:keydown={keydown} />
<div class="wrap">
  <section class="block">
    <small>GALERIE</small>
    <h1 class="page-title">Jardins et travaux forestiers</h1>

    <div class="filters">
      {#each Object.keys(groups) as name}
        <button aria-pressed={filter===name} on:click={()=>{filter=name;index=0;viewed=false}}>{name}</button>
      {/each}
      <span aria-live="polite">{list.length} photos</span>
    </div>
    <div class="gallery">
      {#each list as photo, i}
        <button id={'photo-'+photo.id} class="tile"  aria-label={'Agrandir · ' + photo.title}
          on:click={() => { index = i; viewed = true; dialog.showModal(); }}>
          <img src={'/images/mini-' + photo.id + '.jpg'} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" alt={photo.alt} />
          <b>{photo.title}<span aria-hidden="true">↗</span></b>
        </button>
      {/each}
    </div>
  </section>
</div>
<dialog bind:this={dialog} aria-label="Photos des réalisations">
  <div class="row">
    <small>PHOTO · {index+1} / {list.length}</small>
    <button class="close" aria-label="Fermer la galerie" on:click={() => dialog.close()}>×</button>
  </div>
  {#if viewed}
    <img id="full" on:touchstart={e=>start=e.touches.length===1?e.touches[0]:null} on:touchend={swipe} data-frame={index} src={'/images/chantier-' + list[index].id + '.jpg'} alt={list[index].alt} />
  {/if}
  <div class="row">
    <button on:click={() => move(-1)} aria-label="Image précédente">←</button>
    <strong aria-live="polite">{list[index].title}</strong>
    <button on:click={() => move(1)} aria-label="Image suivante">→</button>
  </div>
</dialog>
