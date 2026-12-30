import type { Album, PhysicalPhotoItem, PhysicalStoreConfig, SiteContent } from './types';

export const defaultSiteContent: SiteContent = {
  brandName: 'Julieta Marateo',
  brandTagline: 'Fotógrafa',
  heroTitle: 'Naturaleza sin filtro',
  heroSubtitle: 'Registros vívidos',
  heroButtonText: 'Explorar proyectos',
  heroBgUrl: "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/uatjunu2xy1yvai9osmz.jpg",

  menuHome: 'Inicio',
  menuPortfolio: 'Portfolio',
  menuAbout: 'Sobre mí',
  menuContact: 'Contacto',

  vignettesKicker: 'Vignettes from the edge',
  vignettesTitle: 'A curated selection of recent expeditions and untold stories',
  vignettesLabel1: 'Archivo fotográfico',
  vignettesImage1: "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/uatjunu2xy1yvai9osmz.jpg",
  vignettesImage2: "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599943/julieta-web/paisajismo/c4xvbzbgygdtuxgt83x1.jpg",

  storyKickerLeft: 'Detrás',
  storyKickerRight: 'del lente',
  storyButtonText: 'Sobre mí',
  storyBgUrl: "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599943/julieta-web/paisajismo/c4xvbzbgygdtuxgt83x1.jpg",
  storyPortraitUrl: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788656154/site/lvocwcaiykaddo0byyjj.jpg',

  aboutTitle: 'Julieta Marateo',
  aboutSubtitle: 'Técnica en fotografía',
  aboutBio:
    'Trabajo como fotógrafa independiente y, como tal, me encargo por completo de la preproducción, el registro fotográfico y la postproducción del material.',
  aboutQuote:
    'Soy una aficionada al arte y me interesa explorar distintos recursos estéticos y técnicos, aportando dinamismo y una mirada diferente a cada uno de mis proyectos.',
  aboutImageUrl: 'https://res.cloudinary.com/xsfcv0a8/image/upload/v1788737011/site/ah992tuac0awzfyo7db5.jpg',

  contactTitle: '¡Contactate conmigo!',
  contactSubtitle:
    '¡Si tenés una idea en mente, no dudes en comunicarte conmigo! Estoy a tu disposición para crear un proyecto junta/os.',
  contactEmail: 'julietamarateo4@gmail.com',
  contactPhone: '+54 2281 311917',
  contactLocation: 'Mar del Plata, Argentina.',
  instagramHandle: '@julietamph_',
  whatsappNumber: '+54 2281 311917',

  footerText: 'Registros fotográficos, dirección estética y ediciones físicas Fine Art desde Mar del Plata.',
  copyrightText: '© 2026 Julieta Marateo. Todos los derechos reservados.',
  portfolioTitle: 'Portfolio fotográfico',
  portfolioBgColor: '#f4f2ec',
  globalFont: 'Baskervville',
  sobreMiBgColor: '#f8f6f1',
  faqBgColor: '#eae6dd',
  contactoBgColor: '#0d0e0d',
  isFaqVisible: true,
  isSobreMiVisible: true,
  isContactoVisible: true,
};

export const defaultPhysicalStoreConfig: PhysicalStoreConfig = {
  sectionTitle: 'Fotos Físicas de Colección',
  sectionSubtitle:
    'Obras de autor impresas en papel fotográfico Fine Art con enmarcados artesanales. Piezas de edición limitada listas para colgar.',
  backgroundStyle: { type: 'color', value: '#121413' },
  whatsappNumber: '5492281311917',
  isVisible: true,
};

export const defaultPhysicalPhotos: PhysicalPhotoItem[] = [
  {
    "id": "phys-001",
    "title": "Luz de tarde en la habitación",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599966/julieta-web/a-la-venta/veq4chhkiwft9vhujwov.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 0
  },
  {
    "id": "phys-002",
    "title": "Nocturno de esquina I",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599966/julieta-web/a-la-venta/h6oonrq4pepvvoyz23dt.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 1
  },
  {
    "id": "phys-003",
    "title": "Umbral de hierro y madera",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599944/julieta-web/arquitectura/yfh2gafckpibjaoula7f.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 2
  },
  {
    "id": "phys-004",
    "title": "Fachada nocturna y luz verde",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599966/julieta-web/a-la-venta/bt9vvo5rpfqvfbvhhqwt.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 3
  },
  {
    "id": "phys-005",
    "title": "Esquina bajo sodio",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599966/julieta-web/a-la-venta/mneve2lvukom5p3tsbey.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 4
  },
  {
    "id": "phys-006",
    "title": "Escalera en perspectiva",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/eqlim1tj71in9ulx5u55.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 5
  },
  {
    "id": "phys-007",
    "title": "Reflejo del atardecer",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/yh9nqpz1kgboqa4eoxtv.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 6
  },
  {
    "id": "phys-008",
    "title": "Pasillo hacia la luz",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/xruqlgsudlykr1ekruxp.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 7
  },
  {
    "id": "phys-009",
    "title": "Corteza y ladrillo",
    "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599944/julieta-web/paisajismo/k0e9ekp05c4jix2vezo0.jpg",
    "price": 45000,
    "currency": "ARS",
    "isActive": true,
    "isSoldOut": false,
    "customAttributes": [
      {
        "label": "Tamaño",
        "value": "30x45 cm (otras medidas a pedido)"
      },
      {
        "label": "Papel / Soporte",
        "value": "Papel fotográfico Fine Art"
      },
      {
        "label": "Edición / Tirada",
        "value": "Edición limitada firmada"
      }
    ],
    "displayOrder": 8
  }
];

export const defaultAlbums: Album[] = [
  {
    "id": "paisajismo",
    "name": "Paisajismo",
    "title": "Paisajismo",
    "subtitle": "Naturaleza y horizonte",
    "category": "Paisajismo",
    "description": "Registros de viajes, paisajes abiertos y luz natural.",
    "backgroundColor": "#f4f2ec",
    "coverImage": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/uims2s19ivk3yszb0ldc.jpg",
    "coverImageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/uims2s19ivk3yszb0ldc.jpg",
    "displayOrder": 0,
    "order": 0,
    "rotation": 0,
    "zIndex": 1,
    "count": 18,
    "photos": [
      {
        "id": "7b087c6f-f55d-4ea0-ba6b-6b52e0f6a789",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599941/julieta-web/paisajismo/gfe1e6bywrke3s6vovf7.jpg",
        "orientation": "landscape",
        "displayOrder": 1,
        "order": 1,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "acf50caf-55d8-4e6e-9244-b282858be743",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/ywhoxro1kfj0ymcyckbo.jpg",
        "orientation": "portrait",
        "displayOrder": 2,
        "order": 2,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "8fb7a98c-23f1-48d9-b227-b8774869996b",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/uidpcda6ad0025cbncaf.jpg",
        "orientation": "landscape",
        "displayOrder": 3,
        "order": 3,
        "width": 5736,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "b031b241-e4de-4f39-8256-75c0dfa70856",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/om3dtd3allapbgwtoda1.jpg",
        "orientation": "landscape",
        "displayOrder": 4,
        "order": 4,
        "width": 4608,
        "height": 3440,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "bf982625-3a65-4264-9651-ede096416d39",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/biwqmayw6tsmkqt2s7cz.jpg",
        "orientation": "portrait",
        "displayOrder": 5,
        "order": 5,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "2ff0feab-aab8-442d-919a-8e581a9ae313",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599941/julieta-web/paisajismo/qwputdyempryf6mu2pdw.jpg",
        "orientation": "landscape",
        "displayOrder": 6,
        "order": 6,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "19d33c79-072b-4454-9a18-b795ec98a7a8",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/uatjunu2xy1yvai9osmz.jpg",
        "orientation": "landscape",
        "displayOrder": 7,
        "order": 7,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "74a45e9c-d1fa-471a-bf27-f81c81f33291",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599942/julieta-web/paisajismo/uims2s19ivk3yszb0ldc.jpg",
        "orientation": "landscape",
        "displayOrder": 8,
        "order": 8,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "0539cb93-a122-4264-8149-ba4e1c88a071",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599943/julieta-web/paisajismo/c4xvbzbgygdtuxgt83x1.jpg",
        "orientation": "landscape",
        "displayOrder": 9,
        "order": 9,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "ac58fb4d-9840-455d-b044-1ebe7cab8f6d",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599943/julieta-web/paisajismo/jjkj4uat6xilvugdqjmc.jpg",
        "orientation": "landscape",
        "displayOrder": 10,
        "order": 10,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "304785e4-373b-473d-9cd4-f1074fed9fc8",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599943/julieta-web/paisajismo/mnaxbnvydmhzq91pfsln.jpg",
        "orientation": "landscape",
        "displayOrder": 11,
        "order": 11,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "97c62602-e42f-4597-9ad8-b4db9cfb5ac7",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/paisajismo/fpel45m84inmvshngius.jpg",
        "orientation": "landscape",
        "displayOrder": 12,
        "order": 12,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c5832e10-c82b-40a0-9739-7bdebd80544b",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599943/julieta-web/paisajismo/ua8htqnuvvwgpk9dyjm6.jpg",
        "orientation": "landscape",
        "displayOrder": 13,
        "order": 13,
        "width": 2544,
        "height": 1696,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "041f182a-3406-4b4d-874e-b57f7ec8589d",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599943/julieta-web/paisajismo/cacuf2nnaegjylgnaglu.jpg",
        "orientation": "landscape",
        "displayOrder": 14,
        "order": 14,
        "width": 2544,
        "height": 1696,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "0a490c8b-bc34-43d5-b4e5-1ef165439690",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599944/julieta-web/paisajismo/ufejqfugimaympbgrl9z.jpg",
        "orientation": "landscape",
        "displayOrder": 15,
        "order": 15,
        "width": 2544,
        "height": 1696,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "28dbccfe-ad43-4fde-84e4-f992a4459b09",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599944/julieta-web/paisajismo/f7byeznnoxsp0r8udqme.jpg",
        "orientation": "portrait",
        "displayOrder": 16,
        "order": 16,
        "width": 1696,
        "height": 2544,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "f93c3244-2e4f-4e0b-ad94-a12a12badea6",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599944/julieta-web/paisajismo/r7ewdetnacevfmrjthif.jpg",
        "orientation": "landscape",
        "displayOrder": 17,
        "order": 17,
        "width": 2544,
        "height": 1696,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "92febbbe-4d2c-46a8-8114-cfac48724fe1",
        "albumId": "paisajismo",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599944/julieta-web/paisajismo/k0e9ekp05c4jix2vezo0.jpg",
        "orientation": "portrait",
        "displayOrder": 18,
        "order": 18,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      }
    ]
  },
  {
    "id": "arquitectura",
    "name": "Arquitectura",
    "title": "Arquitectura",
    "subtitle": "Fachadas e interiores",
    "category": "Arquitectura",
    "description": "Geometría, materia y perspectiva en espacios urbanos e interiores.",
    "backgroundColor": "#f4f2ec",
    "coverImage": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/axdaqxkxqdmdfz7cnqmv.jpg",
    "coverImageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/axdaqxkxqdmdfz7cnqmv.jpg",
    "displayOrder": 1,
    "order": 1,
    "rotation": 0,
    "zIndex": 1,
    "count": 19,
    "photos": [
      {
        "id": "b08ecaef-43d7-4fd7-8659-4aac26320aa3",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599944/julieta-web/arquitectura/yfh2gafckpibjaoula7f.jpg",
        "orientation": "portrait",
        "displayOrder": 1,
        "order": 1,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "536b679c-1015-4b61-9d3e-a38065ef6cc4",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/ee8scytul1q82vrrtjde.jpg",
        "orientation": "portrait",
        "displayOrder": 2,
        "order": 2,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "661300fe-fa58-41ee-ae57-4c64312db887",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/uyxkspnlpezivokwxmga.jpg",
        "orientation": "landscape",
        "displayOrder": 3,
        "order": 3,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "f93c9a5c-4df6-446d-a29b-4f0dcd2396e6",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/eqlim1tj71in9ulx5u55.jpg",
        "orientation": "portrait",
        "displayOrder": 4,
        "order": 4,
        "width": 3456,
        "height": 5044,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "29e74d79-8370-42fb-93e9-9586940c875b",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/yh9nqpz1kgboqa4eoxtv.jpg",
        "orientation": "portrait",
        "displayOrder": 5,
        "order": 5,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "3f384dd2-4e0e-4f22-8501-f7d2648da350",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599945/julieta-web/arquitectura/xruqlgsudlykr1ekruxp.jpg",
        "orientation": "portrait",
        "displayOrder": 6,
        "order": 6,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "8d69c65b-2422-45c8-8a61-5c9cf3f1a5b3",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599946/julieta-web/arquitectura/t6z3gbtyhlgxtgtvf47i.jpg",
        "orientation": "portrait",
        "displayOrder": 7,
        "order": 7,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "6ea51ddb-77a7-41a0-9290-97c69fb007d2",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599946/julieta-web/arquitectura/w9vngeigadpbceyqagey.jpg",
        "orientation": "landscape",
        "displayOrder": 8,
        "order": 8,
        "width": 4608,
        "height": 3440,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "9f40eaa2-7ceb-4470-a32d-8024ab97c4a7",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599946/julieta-web/arquitectura/bskfzd6pz8pu2ir6uf8f.jpg",
        "orientation": "landscape",
        "displayOrder": 9,
        "order": 9,
        "width": 4608,
        "height": 3440,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "f0564a7e-128e-49d6-a310-7056f72585a9",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599946/julieta-web/arquitectura/zd0zzfoeqxhqylofdk6r.jpg",
        "orientation": "landscape",
        "displayOrder": 10,
        "order": 10,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "cb95e4b0-5fee-4cea-806a-b5ce5e2eaeef",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599946/julieta-web/arquitectura/wptuvaec3cn8iqtkj3bx.jpg",
        "orientation": "portrait",
        "displayOrder": 11,
        "order": 11,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c4807194-a233-42ab-942c-9a06e0c293f2",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/cdu0synrvygrqs0yap3y.jpg",
        "orientation": "portrait",
        "displayOrder": 12,
        "order": 12,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c3c25d3d-2c47-4015-9070-d79bdd1b1735",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/o5lj3ael8ycysvxwijlo.jpg",
        "orientation": "landscape",
        "displayOrder": 13,
        "order": 13,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "d8b3f354-3ece-4780-9830-a744393f538b",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/g4hdyrdfbvh8bjhfvjgh.jpg",
        "orientation": "landscape",
        "displayOrder": 14,
        "order": 14,
        "width": 2544,
        "height": 1696,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "be28801c-fc94-4154-b01c-0566e4031405",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/ej7thu8kjjzrbjgyhop4.jpg",
        "orientation": "portrait",
        "displayOrder": 15,
        "order": 15,
        "width": 1696,
        "height": 2544,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "e7cf5c66-054b-4209-90d9-cb3476c7cc8d",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/fxo429qgjqdnqieyvtkz.jpg",
        "orientation": "portrait",
        "displayOrder": 16,
        "order": 16,
        "width": 1696,
        "height": 2544,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "52083c9b-577d-41b1-9237-f04fd2b8e977",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/gez3k0unafvxehrrmxd5.jpg",
        "orientation": "landscape",
        "displayOrder": 17,
        "order": 17,
        "width": 998,
        "height": 631,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "682ab790-ea51-4a08-8267-b868e051c319",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/axdaqxkxqdmdfz7cnqmv.jpg",
        "orientation": "portrait",
        "displayOrder": 18,
        "order": 18,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "fd1d8e95-5455-47ca-a9ba-0f37d76430e0",
        "albumId": "arquitectura",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599947/julieta-web/arquitectura/ejhqriwzyqs1qdvhbmfr.jpg",
        "orientation": "landscape",
        "displayOrder": 19,
        "order": 19,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      }
    ]
  },
  {
    "id": "foto-producto",
    "name": "Foto producto",
    "title": "Foto producto",
    "subtitle": "Estética y objetos",
    "category": "Foto producto",
    "description": "Composición, textura e iluminación para marcas y productos.",
    "backgroundColor": "#f4f2ec",
    "coverImage": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599948/julieta-web/foto-producto/zbshmcwow9xxgneis76a.jpg",
    "coverImageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599948/julieta-web/foto-producto/zbshmcwow9xxgneis76a.jpg",
    "displayOrder": 2,
    "order": 2,
    "rotation": 0,
    "zIndex": 1,
    "count": 10,
    "photos": [
      {
        "id": "62cd802f-386a-4df6-8afd-8d870f9958de",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599948/julieta-web/foto-producto/zbshmcwow9xxgneis76a.jpg",
        "orientation": "portrait",
        "displayOrder": 1,
        "order": 1,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "a675f7aa-1a22-4b95-98a2-729f433dc722",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599948/julieta-web/foto-producto/umgfzi1xqjrb8ghxxgow.jpg",
        "orientation": "portrait",
        "displayOrder": 2,
        "order": 2,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "2e7077fb-017c-4066-8f98-19e8c7624770",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599949/julieta-web/foto-producto/ce78v7de1qnjpeahippo.jpg",
        "orientation": "portrait",
        "displayOrder": 3,
        "order": 3,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "90ce7253-4e77-46ff-92c6-0ac0a9142b79",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599949/julieta-web/foto-producto/tqt4jjvew2wexpqht3me.jpg",
        "orientation": "portrait",
        "displayOrder": 4,
        "order": 4,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "ea3f9160-ffad-491a-bc19-5d7cae7ee589",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599949/julieta-web/foto-producto/rnsk8omn3piyrfxacywi.jpg",
        "orientation": "portrait",
        "displayOrder": 5,
        "order": 5,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c63d0fab-f0b9-4a3b-9bf0-582e447ef157",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599949/julieta-web/foto-producto/qwbrgtw9sqzh7x04bug9.jpg",
        "orientation": "portrait",
        "displayOrder": 6,
        "order": 6,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "09a4c28d-ec44-4ee0-852d-c0cb6a3c1f32",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/foto-producto/gyobvwphdqtkoiuag2kx.jpg",
        "orientation": "portrait",
        "displayOrder": 7,
        "order": 7,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "67eb133a-6584-4a81-8685-4c159c38ae16",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/foto-producto/n4zjotpoth1uaggwybh1.jpg",
        "orientation": "portrait",
        "displayOrder": 8,
        "order": 8,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "a1bf204d-cdab-4244-852c-5f89d40e2e2d",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/foto-producto/puabga1jlddxawpfafso.jpg",
        "orientation": "portrait",
        "displayOrder": 9,
        "order": 9,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "54b96c7a-c4bf-4694-944d-dd3567bf38eb",
        "albumId": "foto-producto",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/foto-producto/cimytuisbn1ld5kjp6q6.jpg",
        "orientation": "portrait",
        "displayOrder": 10,
        "order": 10,
        "width": 1817,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      }
    ]
  },
  {
    "id": "moda",
    "name": "Moda",
    "title": "Moda",
    "subtitle": "Moda editorial",
    "category": "Moda",
    "description": "Producciones de estilismo, retrato y dirección de arte.",
    "backgroundColor": "#0d0e0d",
    "coverImage": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/moda/p0yupzgxnlcx10dqj3no.jpg",
    "coverImageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/moda/p0yupzgxnlcx10dqj3no.jpg",
    "displayOrder": 3,
    "order": 3,
    "rotation": 0,
    "zIndex": 1,
    "count": 45,
    "photos": [
      {
        "id": "612cd0ee-6204-4ddf-a768-f0c8623a50d6",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/moda/gllktvpppp0ifroexulm.jpg",
        "orientation": "portrait",
        "displayOrder": 1,
        "order": 1,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "35a0e962-9c93-4f0a-93cc-c551a46463c5",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/moda/p0yupzgxnlcx10dqj3no.jpg",
        "orientation": "landscape",
        "displayOrder": 2,
        "order": 2,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "d7b4e03d-1f0c-48e1-9b66-c64c2662e696",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/moda/uqfumu9jtpxw9fteu79m.jpg",
        "orientation": "landscape",
        "displayOrder": 3,
        "order": 3,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "73271620-4f81-48ef-b0b3-efb710920b26",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599950/julieta-web/moda/r9064iepf7iaud14r1xv.jpg",
        "orientation": "landscape",
        "displayOrder": 4,
        "order": 4,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "437d2bff-6b8c-4409-a1f9-7409885ed685",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599951/julieta-web/moda/eje7mg1fjdbzkyzu5bsu.jpg",
        "orientation": "landscape",
        "displayOrder": 5,
        "order": 5,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "a855b043-e1f1-44e8-a682-2fc3b01d94e7",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599951/julieta-web/moda/jdbw7mfqsj9ngjrjevr5.jpg",
        "orientation": "portrait",
        "displayOrder": 6,
        "order": 6,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "5d783a22-59b6-4e83-81f7-eab82ba8d6b4",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599951/julieta-web/moda/le9fdmw9rzioss2dumg5.jpg",
        "orientation": "portrait",
        "displayOrder": 7,
        "order": 7,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "400692ef-ab60-4cc6-b069-e90aa1d70075",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599951/julieta-web/moda/q24snkyts0wmskdevosd.jpg",
        "orientation": "landscape",
        "displayOrder": 8,
        "order": 8,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "bd4528a0-516f-4e52-ba2b-2e44291e4fec",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599951/julieta-web/moda/xnze86tjfaphvnskqph9.jpg",
        "orientation": "landscape",
        "displayOrder": 9,
        "order": 9,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "efd401cd-6aab-47a7-b574-4a2e5a3984d7",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599952/julieta-web/moda/nx8wn1jipjgscdwg5q6c.jpg",
        "orientation": "landscape",
        "displayOrder": 10,
        "order": 10,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "1faa615a-4f6b-40ec-9bb4-1f7569cb085b",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599951/julieta-web/moda/ooalsmgl3qmzyzjswxmw.jpg",
        "orientation": "landscape",
        "displayOrder": 11,
        "order": 11,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "93052916-dffa-4950-8ddd-2f70c839e1a9",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599952/julieta-web/moda/q6ksuxmjohxzl3ozwzrn.jpg",
        "orientation": "landscape",
        "displayOrder": 12,
        "order": 12,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "40380964-a2dc-4640-b5a5-e9eb8a16bbc3",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599952/julieta-web/moda/fsjjlppptndqqeycvxas.jpg",
        "orientation": "portrait",
        "displayOrder": 13,
        "order": 13,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "a5cb0641-88c7-4da6-a2da-60b66d182995",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599953/julieta-web/moda/vowkrmtqw4alz5f3izlf.jpg",
        "orientation": "portrait",
        "displayOrder": 14,
        "order": 14,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "b891dc92-f954-41d7-823f-8de217415ea5",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599953/julieta-web/moda/s030dlihsx4bx2ptep6f.jpg",
        "orientation": "portrait",
        "displayOrder": 15,
        "order": 15,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "99f0e9f4-0389-4063-88df-4b868de00ce9",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599954/julieta-web/moda/as2gnquaykqjpged49tp.jpg",
        "orientation": "portrait",
        "displayOrder": 16,
        "order": 16,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "ca95d256-f596-480d-9f85-3a204ae36fc3",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599954/julieta-web/moda/a8kb0eorcis62uxy8wah.jpg",
        "orientation": "landscape",
        "displayOrder": 17,
        "order": 17,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "a8b3e868-c8bb-45f6-bf3c-214aefbcc232",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599954/julieta-web/moda/vji1a2zk5geah6jnezwg.jpg",
        "orientation": "landscape",
        "displayOrder": 18,
        "order": 18,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c9448458-1aa8-40b4-a0f5-92bad5787eb6",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599954/julieta-web/moda/cjdi3ukkeekno6twopit.jpg",
        "orientation": "portrait",
        "displayOrder": 19,
        "order": 19,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c05c29c5-a9bd-4910-a871-ee57123506ac",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599955/julieta-web/moda/xo82zyeyio5tgomkpldi.jpg",
        "orientation": "portrait",
        "displayOrder": 20,
        "order": 20,
        "width": 1585,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "4baaba06-6638-49a6-9ef8-581a46fc0f2b",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599955/julieta-web/moda/toniu8aa0q9yzhawwj7b.jpg",
        "orientation": "portrait",
        "displayOrder": 21,
        "order": 21,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "1cc59c81-ce4e-41e0-aa52-c80cc532b966",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599955/julieta-web/moda/cwyhghxa1qrdcjsswhri.jpg",
        "orientation": "portrait",
        "displayOrder": 22,
        "order": 22,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "ad5f6b09-74bc-4000-8f1a-aa5a64b5694e",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599955/julieta-web/moda/vwxmjfupttxlagyil23t.jpg",
        "orientation": "landscape",
        "displayOrder": 23,
        "order": 23,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c72cc5d2-7dff-4888-ac3d-d36f5bc4441b",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599956/julieta-web/moda/fzqsjmozi9twm5ub9tqk.jpg",
        "orientation": "landscape",
        "displayOrder": 24,
        "order": 24,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "6d05e509-4cb0-4fd1-8c9f-fe1ec4e05242",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599956/julieta-web/moda/cmixzbhiebzu1tky92cy.jpg",
        "orientation": "portrait",
        "displayOrder": 25,
        "order": 25,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "d3b60150-a382-4879-9cc5-9bf206a59cca",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599956/julieta-web/moda/zxmyoqabytacdrcakv6r.jpg",
        "orientation": "portrait",
        "displayOrder": 26,
        "order": 26,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "867a7ef1-5099-47ea-b9e7-35a75b4ac728",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599957/julieta-web/moda/i1pcrm0epw5ejkatkjlu.jpg",
        "orientation": "portrait",
        "displayOrder": 27,
        "order": 27,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "bfc7105a-8df2-4a1f-bd10-c79cfa83172a",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599958/julieta-web/moda/qi3xway3z2tcsa4n5h8o.jpg",
        "orientation": "portrait",
        "displayOrder": 28,
        "order": 28,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "34f9a08f-1d99-4971-92f5-ccf958e3613b",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599958/julieta-web/moda/tbonjogsn9yohvj3lbuv.jpg",
        "orientation": "portrait",
        "displayOrder": 29,
        "order": 29,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "958c90c1-008d-4f13-b6aa-38544b52ee60",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599958/julieta-web/moda/bp5lctsmmtl5x4umh6wt.jpg",
        "orientation": "portrait",
        "displayOrder": 30,
        "order": 30,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "1f7ebb65-0243-4760-afbf-1e41719002e7",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599958/julieta-web/moda/ifa2shh5ljqtvr6w6av2.jpg",
        "orientation": "landscape",
        "displayOrder": 31,
        "order": 31,
        "width": 2600,
        "height": 1733,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "ad9d307c-3de7-4c73-9710-229c8ca6d2a0",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599958/julieta-web/moda/ksw23bzjw1lecmkty14a.jpg",
        "orientation": "portrait",
        "displayOrder": 32,
        "order": 32,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "a150aac5-38fc-4568-ba4d-3a015ce508a2",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599958/julieta-web/moda/zat8sfbdmid11zktxu7k.jpg",
        "orientation": "portrait",
        "displayOrder": 33,
        "order": 33,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "043ccf6f-4f17-4a09-baff-e4ce6ef1c1fd",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599959/julieta-web/moda/higbkv61dopzternw3aa.jpg",
        "orientation": "portrait",
        "displayOrder": 34,
        "order": 34,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "954353c2-918f-4faa-9679-47aacf333ab3",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599960/julieta-web/moda/hqmcgf6y319lfv7uagyu.jpg",
        "orientation": "portrait",
        "displayOrder": 35,
        "order": 35,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "79411f4e-4fe7-475d-a064-0f3b085815df",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599960/julieta-web/moda/kzdb8ea7oozvzv7fvqrn.jpg",
        "orientation": "portrait",
        "displayOrder": 36,
        "order": 36,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "1e1ddd44-a598-444f-a396-64c4ab54dc75",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599960/julieta-web/moda/kzo4plxgs6c9qrpy0o5r.jpg",
        "orientation": "portrait",
        "displayOrder": 37,
        "order": 37,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c6833bb1-09af-4459-98ab-9b1d7562b1d8",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599960/julieta-web/moda/b6eufvawmuj82ih4tu8g.jpg",
        "orientation": "portrait",
        "displayOrder": 38,
        "order": 38,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "9e9fef65-773a-426d-a7b4-f37aa6ef188d",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599960/julieta-web/moda/tcfiax3injtxxnnpelig.jpg",
        "orientation": "portrait",
        "displayOrder": 39,
        "order": 39,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "86d6066b-648d-427a-98bc-3cc6bc3ca3dd",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/moda/etwgqqpjpaaiadklz4kb.jpg",
        "orientation": "portrait",
        "displayOrder": 40,
        "order": 40,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "399f18b3-0496-4c2e-9589-9c3065fde762",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/moda/lbmy3vfxiffd5i1hm9g7.jpg",
        "orientation": "landscape",
        "displayOrder": 41,
        "order": 41,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "f49f2573-f0d9-4f1a-b351-39c030f38d04",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/moda/n8eccspctrdqyy15wxhx.jpg",
        "orientation": "landscape",
        "displayOrder": 42,
        "order": 42,
        "width": 5106,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "dfa271dd-475c-42da-998a-17b00f7cfba5",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/moda/ajjtcn9oqfuyeormh4so.jpg",
        "orientation": "landscape",
        "displayOrder": 43,
        "order": 43,
        "width": 5322,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "7f5e72ce-fe13-4fe4-8c38-16e34824eaee",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/moda/nm1fqdawpyaq8b6fmhtq.jpg",
        "orientation": "landscape",
        "displayOrder": 44,
        "order": 44,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "fa2773d8-ad23-4c39-9eb9-0de2497de13a",
        "albumId": "moda",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/moda/qq07277trc9th7u5weyn.jpg",
        "orientation": "portrait",
        "displayOrder": 45,
        "order": 45,
        "width": 1733,
        "height": 2600,
        "rotation": 0,
        "zIndex": 1
      }
    ]
  },
  {
    "id": "sesiones-personalizadas",
    "name": "Sesiones personalizadas",
    "title": "Sesiones personalizadas",
    "subtitle": "Retratos a medida",
    "category": "Sesiones personalizadas",
    "description": "Retratos de autor en exteriores y estudio con impronta personal.",
    "backgroundColor": "#f4f2ec",
    "coverImage": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/sesiones-personalizadas/sksvg6wlifls33ubegkx.jpg",
    "coverImageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/sesiones-personalizadas/sksvg6wlifls33ubegkx.jpg",
    "displayOrder": 4,
    "order": 4,
    "rotation": 0,
    "zIndex": 1,
    "count": 20,
    "photos": [
      {
        "id": "c0fbf132-3bee-43dc-92f1-9914453f0221",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599961/julieta-web/sesiones-personalizadas/sksvg6wlifls33ubegkx.jpg",
        "orientation": "landscape",
        "displayOrder": 1,
        "order": 1,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "962ca21c-c95b-4b8d-92d8-533debabbcf7",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599962/julieta-web/sesiones-personalizadas/rsjntpcl6rzqs67oq6d0.jpg",
        "orientation": "landscape",
        "displayOrder": 2,
        "order": 2,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "79df8f70-93fd-4a06-989e-acc98fb1cc26",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599962/julieta-web/sesiones-personalizadas/fmgyqwctnrmp4akh8jji.jpg",
        "orientation": "landscape",
        "displayOrder": 3,
        "order": 3,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "e33e4340-2d87-4303-aa25-0549c031ddc5",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599962/julieta-web/sesiones-personalizadas/ajexygw86v1yirjqwiyi.jpg",
        "orientation": "landscape",
        "displayOrder": 4,
        "order": 4,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "a4319d20-38b4-455f-b02e-10562426cc4e",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599962/julieta-web/sesiones-personalizadas/xankzjqx8hob4lrcn6gl.jpg",
        "orientation": "portrait",
        "displayOrder": 5,
        "order": 5,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "5b992a8d-ace8-415c-97d2-8b03cbdad5bb",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599962/julieta-web/sesiones-personalizadas/btuxivtgx4nuhoyvwn1n.jpg",
        "orientation": "landscape",
        "displayOrder": 6,
        "order": 6,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "48c96fd2-59e6-41e3-b212-3886954a051a",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599962/julieta-web/sesiones-personalizadas/ayfcx0xhqmjn6czzjaal.jpg",
        "orientation": "portrait",
        "displayOrder": 7,
        "order": 7,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "be744cc4-a159-4eb9-ad3d-81e0ddcd75b7",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/exhwf445i0jghgxkpknc.jpg",
        "orientation": "landscape",
        "displayOrder": 8,
        "order": 8,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "3231d1da-a4ae-4d7a-bb07-662e15a59d86",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/bzgaocu3g7nr7dkp6kvh.jpg",
        "orientation": "portrait",
        "displayOrder": 9,
        "order": 9,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "e738d287-ff42-4552-ae61-8e2c739536b3",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/vqt6aokcx0c1dxanbdsj.jpg",
        "orientation": "landscape",
        "displayOrder": 10,
        "order": 10,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "17311903-2dfd-42b6-8ff5-14bd69dfd341",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/revskgqz7qaldwwbq8iq.jpg",
        "orientation": "landscape",
        "displayOrder": 11,
        "order": 11,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "53f8e9b1-0fe8-49a8-8126-4b5b4ad0738f",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/ac3flra5o1c7os69zuol.jpg",
        "orientation": "landscape",
        "displayOrder": 12,
        "order": 12,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "00c09612-30a5-48ec-8604-f94e412c035f",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/z2qmesg3kccqhlse3k7o.jpg",
        "orientation": "landscape",
        "displayOrder": 13,
        "order": 13,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "e5a804a2-c471-4c1f-9229-b50645f0af1d",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/lyoqcgwjm1hg72mfhrlf.jpg",
        "orientation": "landscape",
        "displayOrder": 14,
        "order": 14,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "e0574d54-3e27-41e6-99a3-ce675d3c2dc3",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/sesiones-personalizadas/vmzjhbaz5gfqhqdmjel3.jpg",
        "orientation": "portrait",
        "displayOrder": 15,
        "order": 15,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "3fe9ccf6-d4dc-4226-8d8c-054139c46da1",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599963/julieta-web/sesiones-personalizadas/rftkt7mljlmreylbqzc7.jpg",
        "orientation": "landscape",
        "displayOrder": 16,
        "order": 16,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "c74cd890-fde4-4a3c-b5ce-3a0c6b8243a9",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/sesiones-personalizadas/avt2phzsdrjtrfbutjeb.jpg",
        "orientation": "landscape",
        "displayOrder": 17,
        "order": 17,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "77d825e3-f9ed-4e91-ad35-1078cc60734f",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/sesiones-personalizadas/xxlizj31fiwsbnphqgzs.jpg",
        "orientation": "landscape",
        "displayOrder": 18,
        "order": 18,
        "width": 6000,
        "height": 4000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "1f30b87a-f7a7-4d94-afd9-d6114c26c045",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/sesiones-personalizadas/mhm4bretorp2bvrbhlcx.jpg",
        "orientation": "portrait",
        "displayOrder": 19,
        "order": 19,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "b6f83fc8-20c0-48e2-b418-9d9e2db5984b",
        "albumId": "sesiones-personalizadas",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/sesiones-personalizadas/q2dm43gse3r7uasx7zej.jpg",
        "orientation": "portrait",
        "displayOrder": 20,
        "order": 20,
        "width": 4000,
        "height": 6000,
        "rotation": 0,
        "zIndex": 1
      }
    ]
  },
  {
    "id": "mirada-libre",
    "name": "Mirada libre",
    "title": "Mirada libre",
    "subtitle": "Ensayo visual",
    "category": "Mirada libre",
    "description": "Exploración autoral, luz espontánea y narrativa abierta.",
    "backgroundColor": "#0d0e0d",
    "coverImage": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/d1hafkdrgxxy3d0uvk3h.jpg",
    "coverImageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/d1hafkdrgxxy3d0uvk3h.jpg",
    "displayOrder": 5,
    "order": 5,
    "rotation": 0,
    "zIndex": 1,
    "count": 9,
    "photos": [
      {
        "id": "000094e6-b1c4-4ef3-93ad-d35bb9745101",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/mirada-libre/mgbg3rameha1pigwybnq.jpg",
        "orientation": "landscape",
        "displayOrder": 1,
        "order": 1,
        "width": 2600,
        "height": 1878,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "1270e991-5236-41d2-9ce5-f4186788e615",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/mirada-libre/ba9kusid7rhyvyn9djaj.jpg",
        "orientation": "landscape",
        "displayOrder": 2,
        "order": 2,
        "width": 2398,
        "height": 1600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "f6031cfc-19d5-4ddf-ad37-f7745a58bdba",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599964/julieta-web/mirada-libre/gz3iysiqzt8yvy2ibxg6.jpg",
        "orientation": "landscape",
        "displayOrder": 3,
        "order": 3,
        "width": 2398,
        "height": 1600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "7ccffd28-5c7f-4897-8f6e-aa2a4fe49249",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/co80v71xdfhkhebcheqf.jpg",
        "orientation": "landscape",
        "displayOrder": 4,
        "order": 4,
        "width": 2398,
        "height": 1600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "535452f2-ff0a-4512-a84b-3ea20b63a399",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/mwxj1jfqti4r2m2kbetg.jpg",
        "orientation": "landscape",
        "displayOrder": 5,
        "order": 5,
        "width": 2398,
        "height": 1600,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "4ba3e878-347a-4a80-88c1-6458806c88b5",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/d1hafkdrgxxy3d0uvk3h.jpg",
        "orientation": "portrait",
        "displayOrder": 6,
        "order": 6,
        "width": 1200,
        "height": 1800,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "f8259014-12ba-4bf0-9128-38b6c72383ba",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/nyvoqoaew66ggmzy1ix5.jpg",
        "orientation": "portrait",
        "displayOrder": 7,
        "order": 7,
        "width": 1200,
        "height": 1800,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "afb806a3-cdac-4019-b74e-94e1eec8cdbd",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/xvwkp98ijynyttadhq2k.jpg",
        "orientation": "portrait",
        "displayOrder": 8,
        "order": 8,
        "width": 1200,
        "height": 1800,
        "rotation": 0,
        "zIndex": 1
      },
      {
        "id": "d21dad48-8ad9-43c5-b919-832aeaa97f54",
        "albumId": "mirada-libre",
        "imageUrl": "https://res.cloudinary.com/xsfcv0a8/image/upload/v1798599965/julieta-web/mirada-libre/jncdipwpalekhgdypcdv.jpg",
        "orientation": "portrait",
        "displayOrder": 9,
        "order": 9,
        "width": 1200,
        "height": 1800,
        "rotation": 0,
        "zIndex": 1
      }
    ]
  }
];
