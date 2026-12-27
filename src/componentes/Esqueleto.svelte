<div class="esq" aria-hidden="true">
  {#each [58, 44, 66, 52, 61, 38, 55, 47] as w, i (i)}
    <div class="fila">
      <span class="circ"></span>
      <span class="txt"><span class="nombre"></span><span class="muestra" style:width="{w}%"></span></span>
    </div>
  {/each}
</div>

<style>
  @keyframes tf-shim { 0% { background-position: -320px 0; } 100% { background-position: 320px 0; } }
  .esq { display: flex; flex-direction: column; margin: 0 40px; border: 1px solid var(--line); border-radius: 24px; background: var(--card); overflow: clip; }
  .fila:first-child { border-top: 0; }
  .fila { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 0 12px; align-items: center; padding: 14px 24px; min-height: 76px; border-top: 1px solid var(--line); }
  .circ { width: 15px; height: 15px; border-radius: 50%; background: var(--hov); }
  .txt { display: flex; flex-direction: column; gap: 7px; }
  .nombre { width: 90px; height: 7px; border-radius: 4px; background: var(--hov); }
  .muestra { height: 24px; border-radius: 5px; background: linear-gradient(90deg, var(--hov) 0%, var(--line2) 50%, var(--hov) 100%) 0 0 / 320px 100% repeat-x; animation: tf-shim 1.2s linear infinite; }
</style>
