import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { StoryCardComponent } from '../../components/story-card/story-card.component';
import { PortfolioComponent } from '../../components/portfolio/portfolio.component';
import { PhysicalShowcaseComponent } from '../../components/physical-showcase/physical-showcase.component';
import { PhysicalPhotoModalComponent } from '../../components/physical-photo-modal/physical-photo-modal.component';
import { PhysicalStoreConfigModalComponent } from '../../components/physical-store-config-modal/physical-store-config-modal.component';
import { AboutComponent } from '../../components/about/about.component';
import { FaqComponent } from '../../components/faq/faq.component';
import { ContactComponent } from '../../components/contact/contact.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { AdminBarComponent } from '../../components/admin-bar/admin-bar.component';
import { ToastContainerComponent } from '../../components/toast-container/toast-container.component';
import { LoginModalComponent } from '../../components/login-modal/login-modal.component';
import { EditTextModalComponent, EditFieldConfig } from '../../components/edit-text-modal/edit-text-modal.component';
import { PhotoModalComponent } from '../../components/photo-modal/photo-modal.component';
import { InboxModalComponent } from '../../components/inbox-modal/inbox-modal.component';
import { TypographyModalComponent } from '../../components/typography-modal/typography-modal.component';
import { SiteContentService } from '../../services/site-content.service';
import { PhysicalStoreService } from '../../services/physical-store.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { MercadoPagoService } from '../../services/mercadopago.service';
import { Photo } from '../../models/photo.model';
import { PhysicalPhotoItem } from '../../models/physical-photo.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    HeroComponent,
    PortfolioComponent,
    PhysicalShowcaseComponent,
    PhysicalPhotoModalComponent,
    PhysicalStoreConfigModalComponent,
    StoryCardComponent,
    AboutComponent,
    FaqComponent,
    ContactComponent,
    FooterComponent,
    AdminBarComponent,
    ToastContainerComponent,
    LoginModalComponent,
    EditTextModalComponent,
    PhotoModalComponent,
    InboxModalComponent,
    TypographyModalComponent
  ],
  template: `
    <div class="relative min-h-screen bg-[#0b0a09] text-[#f2ede4]">
      <!-- Admin Fixed Bar -->
      <app-admin-bar
        (openInbox)="showInboxModal.set(true)"
        (openUploadPhoto)="openNewPhotoModal()"
        (openTypographyModal)="showTypographyModal.set(true)"
      />

      <!-- Editorial Adaptive Navigation -->
      <app-header
        (toggleLogin)="showLoginModal.set(true)"
        (editHeader)="openEditHeaderModal()"
        (openInbox)="showInboxModal.set(true)"
        (openUploadPhoto)="openNewPhotoModal()"
        (openTypographyModal)="showTypographyModal.set(true)"
      />

      <!-- Main Editorial Photography Exhibition Flow -->
      <main id="main-content">
        <!-- 1. Hero Section -->
        <app-hero 
          (editHero)="openEditHeroModal()"
        />

        <!-- 2. Portfolio Section: Asymmetric Mosaic of Albums (Screenshot 1) -->
        <app-portfolio 
          (openUpload)="openNewPhotoModal()"
          (editPortfolio)="openEditPortfolioModal()"
        />

        <!-- 3. Beyond the Frame / Story Card (Screenshot 3) -->
        <app-story-card 
          (editStory)="openEditStoryModal()"
        />

        <!-- 4. Fotos Físicas (Showcase & Venta Directa de Obras) -->
        @if (physicalStoreService.config().isVisible !== false || authService.isAdmin()) {
          <app-physical-showcase 
            (editConfig)="showPhysicalStoreConfigModal.set(true)"
            (addPhoto)="openNewPhysicalPhotoModal()"
            (editPhoto)="openEditPhysicalPhotoModal($event)"
          />
        }

        <!-- 5. About Me / The Story -->
        @if (siteContentService.content().isSobreMiVisible !== false || authService.isAdmin()) {
          <app-about 
            (editAbout)="openEditAboutModal()"
          />
        }

        <!-- 5. FAQ / Preguntas Frecuentes -->
        @if (siteContentService.content().isFaqVisible !== false || authService.isAdmin()) {
          <app-faq />
        }

        <!-- 6. Contact Form -->
        @if (siteContentService.content().isContactoVisible !== false || authService.isAdmin()) {
          <app-contact 
            (editContact)="openEditContactModal()"
            (openInbox)="showInboxModal.set(true)"
          />
        }
      </main>

      <!-- Footer -->
      <app-footer 
        (editFooter)="openEditFooterModal()"
        (toggleLogin)="showLoginModal.set(true)"
      />

      <!-- Global Toast Container -->
      <app-toast-container />

      <!-- Deferred Modals (Only downloaded when opened, optimizing initial bundle) -->
      @defer (when showLoginModal()) {
        @if (showLoginModal()) {
          <app-login-modal (close)="showLoginModal.set(false)" />
        }
      }

      @defer (when showEditTextModal()) {
        @if (showEditTextModal()) {
          <app-edit-text-modal
            [title]="activeEditTitle"
            [fields]="activeEditFields"
            (close)="showEditTextModal.set(false)"
          />
        }
      }

      @defer (when showPhotoModal()) {
        @if (showPhotoModal()) {
          <app-photo-modal
            [photoToEdit]="selectedPhotoToEdit"
            (close)="showPhotoModal.set(false)"
          />
        }
      }

      @defer (when showInboxModal()) {
        @if (showInboxModal()) {
          <app-inbox-modal (close)="showInboxModal.set(false)" />
        }
      }

      @defer (when showTypographyModal()) {
        @if (showTypographyModal()) {
          <app-typography-modal (close)="showTypographyModal.set(false)" />
        }
      }

      @defer (when showPhysicalPhotoModal()) {
        @if (showPhysicalPhotoModal()) {
          <app-physical-photo-modal
            [photoToEdit]="selectedPhysicalPhotoToEdit"
            (close)="showPhysicalPhotoModal.set(false)"
          />
        }
      }

      @defer (when showPhysicalStoreConfigModal()) {
        @if (showPhysicalStoreConfigModal()) {
          <app-physical-store-config-modal
            (close)="showPhysicalStoreConfigModal.set(false)"
          />
        }
      }
    </div>
  `
})
export class HomeComponent implements OnInit {
  readonly siteContentService = inject(SiteContentService);
  readonly physicalStoreService = inject(PhysicalStoreService);
  readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly mpService = inject(MercadoPagoService);

  readonly showLoginModal = signal(false);
  readonly showEditTextModal = signal(false);
  readonly showPhotoModal = signal(false);
  readonly showInboxModal = signal(false);
  readonly showTypographyModal = signal(false);
  readonly showPhysicalPhotoModal = signal(false);
  readonly showPhysicalStoreConfigModal = signal(false);

  selectedPhotoToEdit: Photo | null = null;
  selectedPhysicalPhotoToEdit: PhysicalPhotoItem | null = null;
  activeEditTitle = '';
  activeEditFields: EditFieldConfig[] = [];

  ngOnInit() {
    this.siteContentService.loadContent().subscribe();
    this.physicalStoreService.loadStore(this.authService.isAdmin());
    this.listenToPaymentFeedback();
  }

  private listenToPaymentFeedback() {
    this.route.queryParams.subscribe(params => {
      const feedback = this.mpService.evaluateReturnParams(params);
      if (feedback.status === 'approved') {
        this.toastService.success('¡Pago completado con éxito! Muchas gracias por adquirir esta obra de autor.');
        this.clearPaymentParams();
      } else if (feedback.status === 'pending') {
        this.toastService.info('Tu pago se encuentra pendiente de acreditación en Mercado Pago.');
        this.clearPaymentParams();
      } else if (feedback.status === 'rejected') {
        this.toastService.error('El pago no pudo ser completado. Puedes intentar nuevamente o coordinar por WhatsApp.');
        this.clearPaymentParams();
      }
    });
  }

  private clearPaymentParams() {
    this.router.navigate([], {
      queryParams: {
        status: null,
        collection_status: null,
        payment_id: null,
        collection_id: null,
        external_reference: null,
        payment_type: null,
        merchant_order_id: null,
        preference_id: null,
        site_id: null,
        processing_mode: null,
        merchant_account_id: null
      },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  openNewPhysicalPhotoModal() {
    this.selectedPhysicalPhotoToEdit = null;
    this.showPhysicalPhotoModal.set(true);
  }

  openEditPhysicalPhotoModal(photo: PhysicalPhotoItem) {
    this.selectedPhysicalPhotoToEdit = photo;
    this.showPhysicalPhotoModal.set(true);
  }

  openEditPortfolioModal() {
    this.activeEditTitle = 'Editar Sección Portfolio & Expediciones';
    this.activeEditFields = [
      { key: 'portfolioTitle', label: 'Título Principal de Sección', type: 'text', description: 'Ej: Portfolio & Expediciones' },
      { key: 'portfolioBgColor', label: 'Color de Fondo del Lienzo (HEX)', type: 'text', description: 'Ej: #edf3f8 o #faf9f6' }
    ];
    this.showEditTextModal.set(true);
  }

  openNewPhotoModal() {
    this.selectedPhotoToEdit = null;
    this.showPhotoModal.set(true);
  }

  openEditPhotoModal(photo: Photo) {
    this.selectedPhotoToEdit = photo;
    this.showPhotoModal.set(true);
  }

  openEditHeaderModal() {
    this.activeEditTitle = 'Editar Marca y Menú de Navegación';
    this.activeEditFields = [
      { key: 'brandName', label: 'Nombre de Marca / Fotógrafo', type: 'text' },
      { key: 'brandTagline', label: 'Subtítulo de Marca', type: 'text' },
      { key: 'menuHome', label: 'Texto Menú: Inicio', type: 'text' },
      { key: 'menuPortfolio', label: 'Texto Menú: Portfolio', type: 'text' },
      { key: 'menuAbout', label: 'Texto Menú: Sobre Mí', type: 'text' },
      { key: 'menuContact', label: 'Texto Menú: Contacto', type: 'text' }
    ];
    this.showEditTextModal.set(true);
  }

  openEditHeroModal() {
    this.activeEditTitle = 'Editar Portada (Hero)';
    this.activeEditFields = [
      { key: 'heroTitle', label: 'Título Principal (Editorial)', type: 'text', description: 'Ej: The World, Unfiltered' },
      { key: 'heroSubtitle', label: 'Subtítulo / Slogan', type: 'text' },
      { key: 'heroButtonText', label: 'Texto del Botón', type: 'text' },
      { key: 'heroBgUrl', label: 'Foto de Fondo Panorámica', type: 'image', description: 'Sube un archivo o pega una URL de alta resolución' }
    ];
    this.showEditTextModal.set(true);
  }

  openEditVignettesModal() {
    this.activeEditTitle = 'Editar Sección Viñetas (Vignettes)';
    this.activeEditFields = [
      { key: 'vignettesKicker', label: 'Kicker Superior', type: 'text', description: 'Ej: Vignettes from the edge' },
      { key: 'vignettesTitle', label: 'Titular Principal', type: 'textarea' },
      { key: 'vignettesLabel1', label: 'Etiqueta Destacada Foto 1', type: 'text', description: "Ej: Tokyo's Neon Pulse" },
      { key: 'vignettesImage1', label: 'Foto Principal (Tokio Neón)', type: 'image' },
      { key: 'vignettesImage2', label: 'Foto Secundaria Superpuesta (Desierto/Rocas)', type: 'image' }
    ];
    this.showEditTextModal.set(true);
  }

  openEditStoryModal() {
    this.activeEditTitle = 'Editar Sección Retrato (Beyond the Frame)';
    this.activeEditFields = [
      { key: 'storyKickerLeft', label: 'Texto Izquierdo', type: 'text', description: 'Ej: Beyond the frame' },
      { key: 'storyKickerRight', label: 'Texto Derecho', type: 'text', description: 'Ej: Stories in motion' },
      { key: 'storyButtonText', label: 'Texto del Botón', type: 'text', description: 'Ej: My Story' },
      { key: 'storyPortraitUrl', label: 'Foto Retrato del Fotógrafo', type: 'image' },
      { key: 'storyBgUrl', label: 'Fondo Panorámico Desierto / Montaña', type: 'image' }
    ];
    this.showEditTextModal.set(true);
  }

  openEditAboutModal() {
    this.activeEditTitle = 'Editar Sección Sobre Mí (About)';
    this.activeEditFields = [
      { key: 'aboutTitle', label: 'Título / Nombre', type: 'text' },
      { key: 'aboutSubtitle', label: 'Especialidad / Título Profesional', type: 'text' },
      { key: 'aboutBio', label: 'Biografía Detallada', type: 'textarea' },
      { key: 'aboutQuote', label: 'Cita / Declaración de Artista', type: 'textarea' },
      { key: 'aboutImageUrl', label: 'Foto de Perfil', type: 'image' },
      { key: 'sobreMiBgColor', label: 'Color de Fondo de Sección (HEX)', type: 'text', description: 'Ej: #faf9f6 o #18181b' }
    ];
    this.showEditTextModal.set(true);
  }

  openEditContactModal() {
    this.activeEditTitle = 'Editar Datos de Contacto';
    this.activeEditFields = [
      { key: 'contactTitle', label: 'Título de Contacto', type: 'text' },
      { key: 'contactSubtitle', label: 'Subtítulo / Disponibilidad', type: 'textarea' },
      { key: 'contactEmail', label: 'Email', type: 'text' },
      { key: 'contactPhone', label: 'Teléfono / WhatsApp', type: 'text' },
      { key: 'contactLocation', label: 'Ubicación / Ciudades Base', type: 'text' },
      { key: 'instagramHandle', label: 'Usuario Instagram', type: 'text' },
      { key: 'whatsappNumber', label: 'Número de WhatsApp (con código de país)', type: 'text' },
      { key: 'contactoBgColor', label: 'Color de Fondo de Sección (HEX)', type: 'text', description: 'Ej: #ffffff o #18181b' }
    ];
    this.showEditTextModal.set(true);
  }

  openEditFooterModal() {
    this.activeEditTitle = 'Editar Pie de Página (Footer)';
    this.activeEditFields = [
      { key: 'footerText', label: 'Texto Descriptivo Footer', type: 'textarea' },
      { key: 'copyrightText', label: 'Texto de Copyright', type: 'text' }
    ];
    this.showEditTextModal.set(true);
  }
}
