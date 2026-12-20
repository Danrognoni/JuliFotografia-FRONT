import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterModule],
  template: `
    <main id="main-content" class="min-h-[100svh] bg-[#0b0a09] text-[#f2ede4] flex flex-col justify-between px-6 sm:px-10 lg:px-16 py-10">
      <div class="flex items-center justify-between border-b border-[#f2ede4]/12 pb-5">
        <a routerLink="/" class="font-display text-xl tracking-[0.04em] hover:opacity-75 transition">
          Julieta Marateo
        </a>
        <span class="font-mono-meta text-[#c87d4b]">Error 404</span>
      </div>

      <div class="max-w-3xl my-auto py-16 space-y-6">
        <span class="font-mono-meta text-[#8f877b] block">Archivo Fotográfico · Página no encontrada</span>
        <h1 class="editorial-title" style="font-size: clamp(2.8rem, 7vw, 6.2rem);">
          Fuera de <span class="italic font-light">encuadre</span>
        </h1>
        <p class="text-sm sm:text-base text-[#c7bfb3] font-light max-w-md leading-relaxed">
          La página que buscás no existe o fue movida dentro del archivo. Podés volver a la exposición principal para explorar todas las series.
        </p>
        <div class="pt-4">
          <a
            routerLink="/"
            class="inline-flex items-center gap-3 px-7 py-4 min-h-[48px] bg-[#f2ede4] hover:bg-[#c87d4b] text-[#0b0a09] text-xs font-semibold uppercase tracking-[0.18em] transition"
          >
            <span>Volver a la Exposición</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <div class="border-t border-[#f2ede4]/12 pt-5 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-[#8f877b]">
        <span>Mar del Plata · Argentina</span>
        <span>Fotografía de Autor</span>
      </div>
    </main>
  `
})
export class NotFoundComponent {}
