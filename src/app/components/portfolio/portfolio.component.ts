import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  OnInit,
  Output,
  ViewChild,
  computed,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CdkDragEnd, DragDropModule } from '@angular/cdk/drag-drop';
import { AlbumService } from '../../services/album.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { SiteContentService } from '../../services/site-content.service';
import { MotionService } from '../../services/motion.service';
import { Album } from '../../models/album.model';
import { AlbumModalComponent } from '../album-modal/album-modal.component';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';
import {
  calculateResizeTransform,
  calculateRotationAngle,
  getRotatedCursor,
  TransformHandle,
  TransformRect
} from '../../utils/canvas-transform.util';
import { getContrastTheme, resolveEditorialBg } from '../../utils/color-contrast.util';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, AlbumModalComponent, ScrollRevealDirective],
  template: `
    <section
      id="portfolio"
      class="w-full py-24 sm:py-32 lg:py-40 relative overflow-x-clip transition-colors duration-500"
      [style.backgroundColor]="resolvedBg()"
      [style.color]="portfolioTheme().textPrimary"
    >
      <div class="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        <!-- Chapter Index Hairline Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-4 border-b pb-5 mb-12 sm:mb-16"
          [style.borderColor]="portfolioTheme().borderColor"
        >
          <div class="flex items-center gap-4">
            <span class="font-mono-meta text-[#c87d4b]">02 / Archivo &amp; Series</span>
            <span class="hidden sm:inline font-mono-meta" [style.color]="portfolioTheme().textMuted">
              {{ albumService.albums().length }} Colecciones Curadas
            </span>
          </div>

          <!-- Public Editorial View Mode Switcher (Exposición vs Índice) -->
          @if (!isEditLayoutMode()) {
            <div class="flex items-center gap-6" role="tablist" aria-label="Modo de visualización del portfolio">
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="viewMode() === 'exhibition'"
                (click)="viewMode.set('exhibition')"
                class="font-mono-meta py-2 min-h-[44px] border-b transition-colors cursor-pointer"
                [ngClass]="viewMode() === 'exhibition' ? 'border-[#c87d4b] opacity-100' : 'border-transparent opacity-50 hover:opacity-90'"
              >
                Exposición
              </button>
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="viewMode() === 'index'"
                (click)="viewMode.set('index')"
                class="font-mono-meta py-2 min-h-[44px] border-b transition-colors cursor-pointer"
                [ngClass]="viewMode() === 'index' ? 'border-[#c87d4b] opacity-100' : 'border-transparent opacity-50 hover:opacity-90'"
              >
                Índice ({{ albumService.albums().length }})
              </button>
            </div>
          }
        </div>

        <!-- Monumental Editorial Section Header + Admin Controls -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 sm:mb-24">
          <div class="lg:col-span-8">
            @if (!isEditingTitle()) {
              <div class="flex flex-wrap items-baseline gap-4">
                <h2
                  appScrollReveal="fade-up"
                  class="editorial-title"
                  style="font-size: var(--text-display);"
                  [style.color]="portfolioTheme().textPrimary"
                >
                  {{ titleParts().first }}
                  @if (titleParts().second) {
                    <span class="italic font-light"> {{ titleParts().second }}</span>
                  }
                </h2>

                @if (authService.isAdmin()) {
                  <button
                    type="button"
                    (click)="startEditingTitle()"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                    title="Editar título in-situ"
                  >
                    <span>Editar Título</span>
                  </button>
                }
              </div>
            } @else {
              <div class="flex items-center gap-2 flex-wrap">
                <input
                  type="text"
                  [(ngModel)]="tempPortfolioTitle"
                  (keydown.enter)="savePortfolioTitle()"
                  (keydown.escape)="cancelEditingTitle()"
                  class="text-2xl sm:text-4xl font-display text-neutral-900 bg-white border-2 border-[#c87d4b] px-3 py-1.5 focus:outline-none"
                  placeholder="Portfolio fotográfico"
                />
                <button
                  type="button"
                  (click)="savePortfolioTitle()"
                  [disabled]="savingTitle()"
                  class="px-4 py-2.5 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  {{ savingTitle() ? 'Guardando...' : 'Guardar' }}
                </button>
                <button
                  type="button"
                  (click)="cancelEditingTitle()"
                  class="px-3.5 py-2.5 bg-neutral-200 text-neutral-800 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            }
          </div>

          <div class="lg:col-span-4 flex flex-col lg:items-end gap-4">
            <p
              appScrollReveal="fade-up"
              [revealDelay]="100"
              class="text-sm sm:text-base font-light leading-relaxed lg:text-right max-w-sm"
              [style.color]="portfolioTheme().textSecondary"
            >
              Recorrido por series documentales, arquitectura, moda editorial, retratos y exploración visual libre.
            </p>

            <!-- Admin Quick Action Toolbar (Preserved 100%) -->
            @if (authService.isAdmin()) {
              <div class="flex items-center flex-wrap gap-2 pt-2">
                @if (isEditLayoutMode()) {
                  <button
                    type="button"
                    (click)="saveLayout()"
                    [disabled]="!pendingChanges() || savingLayout()"
                    class="min-h-[44px] px-4 py-2 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                  >
                    {{ savingLayout() ? 'Guardando...' : 'Guardar Layout' }}
                  </button>
                  <button
                    type="button"
                    (click)="autoArrangeCollage()"
                    class="min-h-[44px] px-3.5 py-2 bg-white text-neutral-800 border border-neutral-300 text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                  >
                    Auto Collage
                  </button>
                }

                <button
                  type="button"
                  (click)="toggleEditLayoutMode()"
                  class="min-h-[44px] px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition cursor-pointer"
                  [ngClass]="isEditLayoutMode() ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-neutral-900 border-neutral-300 hover:border-neutral-900'"
                >
                  {{ isEditLayoutMode() ? 'Salir Edición Canvas' : 'Editar Lienzo' }}
                </button>

                <div class="relative">
                  <button
                    type="button"
                    (click)="showSectionBgPicker.set(!showSectionBgPicker())"
                    class="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 bg-white text-neutral-900 text-xs font-semibold border border-neutral-300 cursor-pointer"
                  >
                    <span class="w-3.5 h-3.5 rounded-full border border-black/20" [style.backgroundColor]="resolvedBg()"></span>
                    <span>Fondo</span>
                  </button>

                  @if (showSectionBgPicker()) {
                    <div class="fixed inset-0 z-40" (click)="showSectionBgPicker.set(false)"></div>
                    <div class="absolute top-full right-0 mt-2 z-50 p-4 bg-white shadow-2xl border border-neutral-200 w-72 text-neutral-900 animate-fadeIn" (click)="$event.stopPropagation()">
                      <div class="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
                        <span class="text-xs font-bold uppercase tracking-wider">Fondo Portfolio</span>
                        <button type="button" (click)="showSectionBgPicker.set(false)" class="text-neutral-400 hover:text-black cursor-pointer">✕</button>
                      </div>
                      <div class="grid grid-cols-6 gap-2 mb-3">
                        @for (color of sectionColorPresets; track color) {
                          <button
                            type="button"
                            (click)="onSelectSectionBg(color)"
                            class="w-8 h-8 border-2 transition cursor-pointer"
                            [ngClass]="resolvedBg() === color ? 'border-neutral-900 scale-105' : 'border-neutral-200'"
                            [style.backgroundColor]="color"
                            [title]="color"
                          ></button>
                        }
                      </div>
                      <div class="flex items-center gap-2">
                        <input type="color" [value]="resolvedBg()" (input)="onLiveSectionBg($event)" (change)="onSaveSectionBg($event)" class="w-9 h-9 p-0 border border-neutral-300 cursor-pointer bg-transparent" />
                        <input type="text" [value]="resolvedBg()" (change)="onSaveSectionBgText($event)" placeholder="#f2ede4" class="flex-1 px-3 py-1.5 text-xs font-mono border border-neutral-300 uppercase" />
                      </div>
                    </div>
                  }
                </div>

                @if (!isEditLayoutMode()) {
                  <button
                    type="button"
                    (click)="openCreateAlbumModal()"
                    class="min-h-[44px] px-4 py-2 bg-[#c87d4b] hover:bg-[#dfa074] text-[#0b0a09] text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
                  >
                    + Nuevo Álbum
                  </button>
                }
              </div>
            }
          </div>
        </div>

        <!-- ====================================================================
             MODE 1: CURATED ASYMMETRIC EDITORIAL EXHIBITION (PUBLIC DEFAULT)
             ==================================================================== -->
        @if (!isEditLayoutMode() && viewMode() === 'exhibition') {
          @if (albumService.albums().length === 0) {
            <div class="py-24 text-center border-y" [style.borderColor]="portfolioTheme().borderColor">
              <p class="font-display text-2xl italic opacity-60">El archivo fotográfico se está preparando.</p>
            </div>
          } @else {
            <div class="grid grid-cols-1 md:grid-cols-12 gap-y-16 sm:gap-y-24 md:gap-x-8 lg:gap-x-10 items-start">
              @for (album of albumService.albums(); track album.id; let i = $index) {
                <article
                  appScrollReveal="curtain"
                  [revealDelay]="(i % 2) * 110"
                  (click)="onAlbumClick(album, $event)"
                  (keydown.enter)="navigateToAlbum(album.id)"
                  tabindex="0"
                  role="link"
                  [attr.aria-label]="'Explorar serie ' + (album.title || album.name)"
                  data-cursor="VER SERIE ↗"
                  class="group relative cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c87d4b] focus-visible:outline-offset-4"
                  [ngClass]="getEditorialSlotClasses(i)"
                >
                  <!-- Archival Photographic Frame (Crisp Straight Edges, Zero Cards, Zero Yellow Tags) -->
                  <div
                    class="relative w-full overflow-hidden bg-[#1a1816] editorial-frame"
                    [ngClass]="getEditorialAspectClass(i)"
                  >
                    <img
                      [src]="albumService.getImageUrl(album.coverImageUrl || album.coverImage, i % 6 === 0 || i % 6 === 3 ? 1200 : 900)"
                      [alt]="album.title || album.name"
                      loading="eager"
                      decoding="async"
                      class="w-full h-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                    />

                    <!-- Subtle dark hover sheen (non-invasive) -->
                    <div class="absolute inset-0 bg-[#0b0a09]/0 group-hover:bg-[#0b0a09]/12 transition-colors duration-700 pointer-events-none"></div>

                    <!-- Admin Quick Controls (Hover / Mobile) -->
                    @if (authService.isAdmin()) {
                      <div class="absolute top-3 right-3 z-20 flex items-center gap-1.5 opacity-95 sm:opacity-0 group-hover:opacity-100 transition-opacity" (click)="$event.stopPropagation()">
                        <button
                          type="button"
                          (click)="openEditAlbumModal(album, $event)"
                          class="touch-target-48 w-10 h-10 bg-[#0b0a09]/85 hover:bg-[#c87d4b] text-white hover:text-[#0b0a09] transition cursor-pointer"
                          title="Editar álbum"
                          aria-label="Editar álbum"
                        >
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          (click)="confirmDeleteAlbum(album, $event)"
                          class="touch-target-48 w-10 h-10 bg-[#0b0a09]/85 hover:bg-rose-600 text-white transition cursor-pointer"
                          title="Eliminar álbum"
                          aria-label="Eliminar álbum"
                        >
                          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    }
                  </div>

                  <!-- Museum Plate Caption Footer Beneath Image -->
                  <div
                    class="mt-4 sm:mt-5 pt-3.5 border-t flex items-start justify-between gap-4 transition-colors duration-300"
                    [style.borderColor]="portfolioTheme().borderColor"
                  >
                    <div class="min-w-0 space-y-1">
                      <div class="flex items-center gap-3 min-w-0">
                        <span class="font-mono text-[10px] tracking-[0.16em] text-[#c87d4b] whitespace-nowrap shrink-0">
                          N° {{ formatIndex(i) }}
                        </span>
                        @if (album.subtitle) {
                          <span class="font-mono-meta truncate min-w-0" [style.color]="portfolioTheme().textMuted">
                            {{ album.subtitle }}
                          </span>
                        }
                      </div>
                      <h3
                        class="font-display text-2xl sm:text-3xl lg:text-[2.1rem] leading-[1.08] font-light group-hover:italic transition-all duration-300"
                        [style.color]="portfolioTheme().textPrimary"
                      >
                        {{ album.title || album.name }}
                      </h3>
                      @if (album.description) {
                        <p class="text-xs sm:text-sm font-light line-clamp-2 max-w-md pt-0.5" [style.color]="portfolioTheme().textSecondary">
                          {{ album.description }}
                        </p>
                      }
                    </div>

                    <div class="shrink-0 flex flex-col items-end gap-1.5 pt-0.5">
                      @if (album.photos?.length || album.count) {
                        <span class="font-mono text-[10px] tracking-[0.14em] uppercase" [style.color]="portfolioTheme().textMuted">
                          {{ album.photos?.length || album.count }} obras
                        </span>
                      }
                      <span
                        class="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] opacity-65 group-hover:opacity-100 group-hover:text-[#c87d4b] transition-all duration-300"
                      >
                        <span class="hidden sm:inline">Abrir</span>
                        <span class="inline-block transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5">↗</span>
                      </span>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        }

        <!-- ====================================================================
             MODE 2: INTERACTIVE EDITORIAL ARCHIVE INDEX (HOVER PREVIEW)
             ==================================================================== -->
        @if (!isEditLayoutMode() && viewMode() === 'index') {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div class="lg:col-span-8 border-t" [style.borderColor]="portfolioTheme().borderColor">
              @for (album of albumService.albums(); track album.id; let i = $index) {
                <div
                  (click)="navigateToAlbum(album.id)"
                  (mouseenter)="hoveredIndexAlbum.set(album)"
                  (focus)="hoveredIndexAlbum.set(album)"
                  (keydown.enter)="navigateToAlbum(album.id)"
                  tabindex="0"
                  role="link"
                  data-cursor="VER SERIE ↗"
                  class="group py-6 sm:py-7 border-b flex items-baseline justify-between gap-6 cursor-pointer transition-all duration-300"
                  [style.borderColor]="portfolioTheme().borderColor"
                >
                  <div class="flex items-baseline gap-5 sm:gap-8 min-w-0">
                    <span class="font-mono text-xs text-[#c87d4b] shrink-0">{{ formatIndex(i) }}</span>
                    <div class="min-w-0">
                      <h3 class="font-display text-3xl sm:text-4xl lg:text-5xl font-light group-hover:italic group-hover:translate-x-3 transition-all duration-500">
                        {{ album.title || album.name }}
                      </h3>
                      @if (album.description) {
                        <p class="text-xs sm:text-sm font-light mt-1.5 line-clamp-1" [style.color]="portfolioTheme().textSecondary">
                          {{ album.description }}
                        </p>
                      }
                    </div>
                  </div>

                  <div class="flex items-center gap-6 shrink-0">
                    @if (album.subtitle) {
                      <span class="hidden md:inline font-mono-meta" [style.color]="portfolioTheme().textMuted">
                        {{ album.subtitle }}
                      </span>
                    }
                    <span class="font-mono text-xs opacity-60">
                      {{ album.photos?.length || album.count || 0 }}
                    </span>
                    <span class="text-lg transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#c87d4b]">↗</span>
                  </div>
                </div>
              }
            </div>

            <!-- Sticky Hover Preview Plate (Desktop) -->
            <div class="hidden lg:block lg:col-span-4 lg:sticky lg:top-28">
              @if (activeIndexPreview(); as preview) {
                <div class="space-y-3">
                  <div class="aspect-[4/5] w-full overflow-hidden bg-[#141210]">
                    <img
                      [src]="albumService.getImageUrl(preview.coverImageUrl || preview.coverImage, 900)"
                      [alt]="preview.title || preview.name"
                      class="w-full h-full object-cover transition-all duration-700"
                    />
                  </div>
                  <div class="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase" [style.color]="portfolioTheme().textMuted">
                    <span>{{ preview.title || preview.name }}</span>
                    <span>{{ preview.subtitle }}</span>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- ====================================================================
             MODE 3: ADMIN FREE-FORM CANVAS EDITOR (100% PRESERVED FOR JULIETA)
             ==================================================================== -->
        @if (isEditLayoutMode()) {
          <div
            #canvasContainer
            class="relative w-full transition-all duration-300 select-none pb-24 border-2 border-dashed border-[#c87d4b]/80 bg-[#c87d4b]/[0.03] p-2 sm:p-4"
            [style.minHeight.px]="dynamicMinHeight()"
          >
            <div
              class="absolute inset-0 pointer-events-none opacity-25"
              style="background-image: radial-gradient(circle, #c87d4b 1.2px, transparent 1.2px); background-size: 28px 28px;"
            ></div>

            <div class="relative z-10 mb-6 py-2.5 px-4 bg-[#141210] text-[#f2ede4] text-xs flex items-center justify-between">
              <span><strong>Modo Edición Canvas:</strong> Seleccioná un álbum para mover, rotar o redimensionar.</span>
              @if (pendingChanges()) {
                <span class="font-mono text-[10px] uppercase tracking-wider text-[#c87d4b]">Cambios sin guardar</span>
              }
            </div>

            @for (album of albumService.albums(); track album.id; let i = $index) {
              <div
                cdkDrag
                cdkDragBoundary="#canvasContainer"
                [cdkDragDisabled]="!isEditLayoutMode() || isResizing() || isRotating()"
                (cdkDragEnded)="onDragEnded($event, album)"
                (click)="onAlbumClick(album, $event)"
                class="absolute select-none will-change-transform group album-item-container cursor-grab active:cursor-grabbing"
                [attr.data-album-id]="album.id"
                [style.left.%]="album.xPos ?? 0"
                [style.top.%]="album.yPos ?? 0"
                [style.width.%]="album.width ?? 30"
                [style.height.px]="album.height"
                [style.zIndex]="album.zIndex ?? 1"
              >
                <div
                  cdkDragHandle
                  class="cursor-grab active:cursor-grabbing absolute -top-8 left-0 right-0 h-7 bg-neutral-900 text-white flex items-center justify-between px-2.5 z-30 touch-none"
                >
                  <span class="text-[10px] font-mono">Mover</span>
                  <span class="text-[9px] font-mono text-[#c87d4b]">{{ album.width }}% w</span>
                </div>

                <div
                  class="w-full h-full relative"
                  [style.transform]="'rotate(' + (album.rotation || 0) + 'deg)'"
                  style="transform-origin: center center;"
                >
                  <div class="relative w-full h-full overflow-hidden ring-2 ring-[#c87d4b] bg-neutral-900">
                    <img
                      [src]="albumService.getImageUrl(album.coverImageUrl || album.coverImage, 900)"
                      [alt]="album.name"
                      class="w-full h-full object-cover select-none pointer-events-none"
                      draggable="false"
                    />
                  </div>

                  @if (selectedAlbumId() === album.id) {
                    <div class="absolute -top-6 left-1/2 -translate-x-1/2 w-[1.5px] h-6 bg-[#c87d4b] pointer-events-none"></div>
                    <div class="rotate-handle" (pointerdown)="startRotate($event, album)" title="Rotar">↻</div>
                    <div class="resize-handle resize-corner resize-nw" [style.cursor]="getCursor('nw', album.rotation)" (pointerdown)="startResize($event, album, 'nw')"></div>
                    <div class="resize-handle resize-corner resize-ne" [style.cursor]="getCursor('ne', album.rotation)" (pointerdown)="startResize($event, album, 'ne')"></div>
                    <div class="resize-handle resize-corner resize-se" [style.cursor]="getCursor('se', album.rotation)" (pointerdown)="startResize($event, album, 'se')"></div>
                    <div class="resize-handle resize-corner resize-sw" [style.cursor]="getCursor('sw', album.rotation)" (pointerdown)="startResize($event, album, 'sw')"></div>
                    <div class="resize-handle resize-edge resize-n" [style.cursor]="getCursor('n', album.rotation)" (pointerdown)="startResize($event, album, 'n')"></div>
                    <div class="resize-handle resize-edge resize-s" [style.cursor]="getCursor('s', album.rotation)" (pointerdown)="startResize($event, album, 's')"></div>
                    <div class="resize-handle resize-edge resize-w" [style.cursor]="getCursor('w', album.rotation)" (pointerdown)="startResize($event, album, 'w')"></div>
                    <div class="resize-handle resize-edge resize-e" [style.cursor]="getCursor('e', album.rotation)" (pointerdown)="startResize($event, album, 'e')"></div>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>

      <!-- Delete Album Confirmation Modal -->
      @if (albumToDelete()) {
        <div class="fixed inset-0 z-[9992] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div class="bg-[#141210] text-[#f2ede4] max-w-sm w-full p-7 border border-[#f2ede4]/15" (click)="$event.stopPropagation()">
            <span class="font-mono-meta text-rose-400 block mb-2">Confirmación</span>
            <h4 class="font-display text-2xl mb-2">¿Eliminar álbum?</h4>
            <p class="text-xs text-[#c7bfb3] mb-6 leading-relaxed">
              ¿Estás segura de eliminar <strong class="text-white">"{{ albumToDelete()?.name }}"</strong> y todas sus fotografías asociadas?
            </p>
            <div class="flex items-center justify-end gap-3">
              <button
                type="button"
                (click)="albumToDelete.set(null)"
                [disabled]="deletingAlbum()"
                class="px-4 py-2.5 text-xs uppercase tracking-wider text-[#c7bfb3] hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                (click)="executeDeleteAlbum()"
                [disabled]="deletingAlbum()"
                class="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {{ deletingAlbum() ? 'Borrando...' : 'Eliminar' }}
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Album Create/Edit Modal -->
      @if (showAlbumModal()) {
        <app-album-modal
          [albumToEdit]="selectedAlbumToEdit"
          (close)="closeAlbumModal()"
          (saved)="onAlbumSaved($event)"
        />
      }
    </section>
  `,
  styles: [`
    .rotate-handle {
      position: absolute;
      top: -36px;
      left: 50%;
      transform: translateX(-50%);
      width: 24px;
      height: 24px;
      background-color: #ffffff;
      color: #0b0a09;
      border: 2px solid #0b0a09;
      border-radius: 9999px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      cursor: grab;
      z-index: 75;
      touch-action: none;
    }
    .resize-handle {
      position: absolute;
      background-color: #ffffff;
      border: 2px solid #0b0a09;
      z-index: 70;
      touch-action: none;
    }
    .resize-corner { width: 12px; height: 12px; border-radius: 9999px; }
    .resize-nw { top: -6px; left: -6px; }
    .resize-ne { top: -6px; right: -6px; }
    .resize-se { bottom: -6px; right: -6px; }
    .resize-sw { bottom: -6px; left: -6px; }
    .resize-edge { border-radius: 9999px; }
    .resize-n { top: -5px; left: 50%; transform: translateX(-50%); width: 18px; height: 7px; }
    .resize-s { bottom: -5px; left: 50%; transform: translateX(-50%); width: 18px; height: 7px; }
    .resize-e { right: -5px; top: 50%; transform: translateY(-50%); width: 7px; height: 18px; }
    .resize-w { left: -5px; top: 50%; transform: translateY(-50%); width: 7px; height: 18px; }
  `]
})
export class PortfolioComponent implements OnInit {
  @Output() openUpload = new EventEmitter<void>();
  @Output() editPortfolio = new EventEmitter<void>();
  @ViewChild('canvasContainer') canvasContainer!: ElementRef<HTMLDivElement>;

  readonly albumService = inject(AlbumService);
  readonly authService = inject(AuthService);
  readonly siteContentService = inject(SiteContentService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly motionService = inject(MotionService);

  readonly Math = Math;

  readonly viewMode = signal<'exhibition' | 'index'>('exhibition');
  readonly hoveredIndexAlbum = signal<Album | null>(null);

  readonly activeIndexPreview = computed(() => {
    return this.hoveredIndexAlbum() || this.albumService.albums()[0] || null;
  });

  // In-situ Title Editing
  readonly isEditingTitle = signal<boolean>(false);
  tempPortfolioTitle = '';
  readonly savingTitle = signal<boolean>(false);

  readonly resolvedBg = computed(() =>
    resolveEditorialBg(this.siteContentService.content().portfolioBgColor, '#f2ede4')
  );

  readonly portfolioTheme = computed(() => getContrastTheme(this.resolvedBg()));

  readonly titleParts = computed(() => {
    const raw = (this.siteContentService.content().portfolioTitle || 'Portfolio fotográfico').trim();
    const parts = raw.split(/\s+/);
    if (parts.length <= 1) return { first: raw, second: '' };
    return { first: parts[0], second: parts.slice(1).join(' ') };
  });

  formatIndex(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  /**
   * Asymmetric Museum Exhibition Layout Rhythm:
   * Alternates dramatic hero landscapes, offset tall portraits, and editorial breathing space.
   */
  getEditorialSlotClasses(index: number): string {
    const slot = index % 6;
    switch (slot) {
      case 0:
        return 'md:col-span-7 lg:col-span-7';
      case 1:
        return 'w-[86%] ml-auto md:w-full md:ml-0 md:col-span-5 lg:col-span-4 lg:col-start-9 md:mt-16 lg:mt-28';
      case 2:
        return 'w-[88%] md:w-full md:col-span-5 lg:col-span-4 lg:col-start-2 lg:-mt-14';
      case 3:
        return 'md:col-span-7 lg:col-span-6 lg:col-start-7 md:mt-8 lg:mt-12';
      case 4:
        return 'md:col-span-6 lg:col-span-6 md:mt-4';
      default:
        return 'w-[88%] ml-auto md:w-full md:ml-0 md:col-span-6 lg:col-span-5 lg:col-start-8 md:mt-12 lg:mt-24';
    }
  }

  getEditorialAspectClass(index: number): string {
    const slot = index % 6;
    switch (slot) {
      case 0:
        return 'aspect-[16/10]';
      case 1:
        return 'aspect-[3/4]';
      case 2:
        return 'aspect-[4/5]';
      case 3:
        return 'aspect-[4/3]';
      case 4:
        return 'aspect-[16/10]';
      default:
        return 'aspect-[4/5]';
    }
  }

  startEditingTitle() {
    this.tempPortfolioTitle = this.siteContentService.content().portfolioTitle || 'Portfolio fotográfico';
    this.isEditingTitle.set(true);
  }

  cancelEditingTitle() {
    this.isEditingTitle.set(false);
  }

  savePortfolioTitle() {
    const trimmed = this.tempPortfolioTitle.trim();
    if (!trimmed) return;
    this.savingTitle.set(true);
    this.siteContentService.updateContent({ portfolioTitle: trimmed }).subscribe({
      next: () => {
        this.savingTitle.set(false);
        this.isEditingTitle.set(false);
        this.toastService.success('Título del portfolio actualizado');
      },
      error: (err) => {
        this.savingTitle.set(false);
        console.error(err);
        this.toastService.error('Error al guardar el título del portfolio');
      }
    });
  }

  readonly showSectionBgPicker = signal<boolean>(false);
  readonly sectionColorPresets = ['#f2ede4', '#faf7f2', '#e6dfd3', '#141210', '#0b0a09', '#1d3935'];

  onSelectSectionBg(color: string) {
    this.siteContentService.updateContent({ portfolioBgColor: color }).subscribe({
      next: () => {
        this.toastService.success(`Fondo del portfolio actualizado a ${color}`);
      }
    });
  }

  onLiveSectionBg(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value) {
      this.siteContentService.content.update(curr => ({ ...curr, portfolioBgColor: input.value }));
    }
  }

  onSaveSectionBg(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value) {
      this.onSelectSectionBg(input.value);
    }
  }

  onSaveSectionBgText(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input && input.value.trim()) {
      let val = input.value.trim();
      if (!val.startsWith('#') && (val.length === 3 || val.length === 6)) val = '#' + val;
      this.onSelectSectionBg(val);
    }
  }

  // Canvas Editor State
  readonly isEditLayoutMode = signal<boolean>(false);
  readonly pendingChanges = signal<boolean>(false);
  readonly savingLayout = signal<boolean>(false);
  readonly isResizing = signal<boolean>(false);
  readonly isRotating = signal<boolean>(false);
  readonly selectedAlbumId = signal<string | null>(null);
  private highestZIndex = 20;

  readonly showAlbumModal = signal<boolean>(false);
  selectedAlbumToEdit: Album | null = null;
  readonly albumToDelete = signal<Album | null>(null);
  readonly deletingAlbum = signal<boolean>(false);

  readonly loadedImages = signal<Record<string, boolean>>({});

  onImageLoaded(albumId: string) {
    this.loadedImages.update(prev => ({ ...prev, [albumId]: true }));
  }

  readonly dynamicMinHeight = computed(() => {
    const list = this.albumService.albums();
    if (!list || list.length === 0) return 1000;
    const maxY = Math.max(...list.map(a => a.yPos ?? 0));
    return Math.max(1000, maxY * 14 + 500);
  });

  ngOnInit() {
    if (this.albumService.albums().length > 0) {
      this.ensureInitialCoordinates(this.albumService.albums());
    }
    this.albumService.loadAlbums().subscribe(albums => {
      this.ensureInitialCoordinates(albums);
      this.motionService.refresh();
    });
  }

  private ensureInitialCoordinates(albums: Album[]) {
    let modified = false;
    const updated = albums.map((alb, i) => {
      const hasValid = alb.xPos != null && alb.yPos != null && alb.width != null && alb.width > 0;
      if (!hasValid) {
        modified = true;
        const col = i % 3;
        const row = Math.floor(i / 3);
        const staggerOffsets = [2, 7, 3];
        return {
          ...alb,
          xPos: alb.xPos != null ? alb.xPos : parseFloat((col * 31 + 4).toFixed(2)),
          yPos: alb.yPos != null ? alb.yPos : parseFloat((row * 30 + staggerOffsets[col]).toFixed(2)),
          width: alb.width != null && alb.width > 0 ? alb.width : (col === 1 ? 32 : 28),
          zIndex: alb.zIndex != null ? alb.zIndex : (i + 1)
        };
      }
      return alb;
    });

    if (modified) {
      this.albumService.albums.set(updated);
    }
  }

  toggleEditLayoutMode() {
    if (this.isEditLayoutMode() && this.pendingChanges()) {
      const confirmExit = confirm('Tenés modificaciones en el lienzo sin guardar. ¿Deseás salir y descartar?');
      if (!confirmExit) return;
      this.albumService.loadAlbums().subscribe(list => {
        this.ensureInitialCoordinates(list);
        this.pendingChanges.set(false);
        this.isEditLayoutMode.set(false);
      });
      return;
    }
    this.isEditLayoutMode.update(mode => !mode);
  }

  autoArrangeCollage() {
    const list = this.albumService.albums();
    const updated = list.map((alb, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const staggerOffsets = [2, 7, 3];
      return {
        ...alb,
        xPos: parseFloat((col * 31 + 4).toFixed(2)),
        yPos: parseFloat((row * 30 + staggerOffsets[col]).toFixed(2)),
        width: col === 1 ? 33 : 28,
        zIndex: i + 1
      };
    });
    this.albumService.albums.set(updated);
    this.pendingChanges.set(true);
  }

  onDragEnded(event: CdkDragEnd, album: Album) {
    if (!this.canvasContainer?.nativeElement) return;
    const parentRect = this.canvasContainer.nativeElement.getBoundingClientRect();
    if (!parentRect.width || !parentRect.height) return;

    const deltaXPercent = (event.distance.x / parentRect.width) * 100;
    const deltaYPercent = (event.distance.y / parentRect.height) * 100;
    const currentWidth = album.width ?? 30;
    const newX = Math.max(0, Math.min(100 - currentWidth, parseFloat(((album.xPos ?? 0) + deltaXPercent).toFixed(2))));
    const newY = Math.max(0, parseFloat(((album.yPos ?? 0) + deltaYPercent).toFixed(2)));

    this.highestZIndex++;
    const newZIndex = this.highestZIndex;
    album.xPos = newX;
    album.yPos = newY;
    album.zIndex = newZIndex;

    this.albumService.albums.update(items =>
      items.map(a => (a.id === album.id ? { ...a, xPos: newX, yPos: newY, zIndex: newZIndex } : a))
    );
    event.source.reset();
    this.pendingChanges.set(true);
  }

  getCursor(handle: TransformHandle, rotation?: number): string {
    return getRotatedCursor(handle, rotation || 0);
  }

  startRotate(event: PointerEvent, album: Album): void {
    event.stopPropagation();
    event.preventDefault();
    this.isRotating.set(true);
    this.selectedAlbumId.set(album.id);
    this.highestZIndex++;
    album.zIndex = this.highestZIndex;

    const itemElem = (event.target as HTMLElement).closest('.album-item-container') as HTMLElement;
    if (!itemElem) return;
    const rect = itemElem.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const angle = calculateRotationAngle(cx, cy, ev.clientX, ev.clientY, ev.shiftKey);
      album.rotation = angle;
      this.albumService.albums.update(list =>
        list.map(a => (a.id === album.id ? { ...a, rotation: angle, zIndex: this.highestZIndex } : a))
      );
      this.pendingChanges.set(true);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setTimeout(() => this.isRotating.set(false), 60);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  startResize(event: PointerEvent, album: Album, handle: TransformHandle) {
    event.preventDefault();
    event.stopPropagation();
    if (!this.canvasContainer?.nativeElement) return;
    const parentRect = this.canvasContainer.nativeElement.getBoundingClientRect();
    if (!parentRect.width || !parentRect.height) return;

    this.isResizing.set(true);
    this.selectedAlbumId.set(album.id);
    this.highestZIndex++;
    album.zIndex = this.highestZIndex;

    const itemElem = (event.target as HTMLElement).closest('.album-item-container') as HTMLElement;
    if (!itemElem) return;
    const elemRect = itemElem.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;
    const startState: TransformRect = {
      x: elemRect.left - parentRect.left,
      y: elemRect.top - parentRect.top,
      width: elemRect.width,
      height: elemRect.height,
      rotation: album.rotation || 0
    };

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const transformed = calculateResizeTransform(
        startState,
        handle,
        { dx: ev.clientX - startX, dy: ev.clientY - startY },
        { minWidth: 100, minHeight: 80, lockAspectRatio: ev.shiftKey }
      );
      const clampedWidth = Math.min(95, Math.max(10, parseFloat(((transformed.width / parentRect.width) * 100).toFixed(2))));
      const clampedX = Math.max(0, Math.min(100 - clampedWidth, parseFloat(((transformed.x / parentRect.width) * 100).toFixed(2))));
      const clampedY = Math.max(0, parseFloat(((transformed.y / parentRect.height) * 100).toFixed(2)));

      album.width = clampedWidth;
      album.height = transformed.height;
      album.xPos = clampedX;
      album.yPos = clampedY;

      this.albumService.albums.update(list =>
        list.map(a =>
          a.id === album.id
            ? { ...a, width: clampedWidth, height: transformed.height, xPos: clampedX, yPos: clampedY, zIndex: this.highestZIndex }
            : a
        )
      );
      this.pendingChanges.set(true);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setTimeout(() => this.isResizing.set(false), 60);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  saveLayout() {
    this.savingLayout.set(true);
    const payload = this.albumService.albums().map(a => ({
      id: a.id,
      xPos: a.xPos,
      yPos: a.yPos,
      width: a.width,
      height: a.height,
      rotation: a.rotation,
      zIndex: a.zIndex
    }));
    this.albumService.updateAlbumsLayout(payload).subscribe({
      next: () => {
        this.toastService.success('Diseño del lienzo guardado exitosamente');
        this.pendingChanges.set(false);
        this.savingLayout.set(false);
      },
      error: (err) => {
        console.error(err);
        this.toastService.error('Error al guardar el diseño');
        this.savingLayout.set(false);
      }
    });
  }

  onAlbumClick(album: Album, event: MouseEvent) {
    if (this.isEditLayoutMode()) {
      event.stopPropagation();
      this.selectedAlbumId.set(album.id);
      this.highestZIndex++;
      album.zIndex = this.highestZIndex;
      this.albumService.albums.update(list =>
        list.map(a => (a.id === album.id ? { ...a, zIndex: this.highestZIndex } : a))
      );
      return;
    }
    this.navigateToAlbum(album.id);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isEditLayoutMode()) return;
    const target = event.target as HTMLElement;
    if (!target.closest('.album-item-container') && !target.closest('.resize-handle') && !target.closest('.rotate-handle')) {
      this.selectedAlbumId.set(null);
    }
  }

  navigateToAlbum(id: string) {
    this.router.navigate(['/album', id]);
  }

  openCreateAlbumModal() {
    this.selectedAlbumToEdit = null;
    this.showAlbumModal.set(true);
  }

  openEditAlbumModal(album: Album, event: Event) {
    event.stopPropagation();
    this.selectedAlbumToEdit = album;
    this.showAlbumModal.set(true);
  }

  closeAlbumModal() {
    this.showAlbumModal.set(false);
    this.selectedAlbumToEdit = null;
  }

  onAlbumSaved(_album: Album) {
    this.closeAlbumModal();
    this.albumService.loadAlbums().subscribe(list => this.ensureInitialCoordinates(list));
  }

  confirmDeleteAlbum(album: Album, event: Event) {
    event.stopPropagation();
    this.albumToDelete.set(album);
  }

  executeDeleteAlbum() {
    const album = this.albumToDelete();
    if (!album) return;
    this.deletingAlbum.set(true);
    this.albumService.deleteAlbum(album.id).subscribe({
      next: () => {
        this.deletingAlbum.set(false);
        this.toastService.success(`Álbum "${album.name}" eliminado`);
        this.albumToDelete.set(null);
        this.albumService.loadAlbums().subscribe(list => this.ensureInitialCoordinates(list));
      },
      error: (err) => {
        this.deletingAlbum.set(false);
        console.error(err);
        this.toastService.error('Error al eliminar el álbum');
      }
    });
  }
}
