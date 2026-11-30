/* ==========================================================================
   data.js — Single source of truth for Ankur Dhatwalia's portfolio.
   Managed via /arurana24 or edited directly. Keep pure data exports here so
   the admin GitHub PAT publisher can serialize and commit updates cleanly.
   ========================================================================== */

export const PORTFOLIO_DATA = {
  site: {
    name: 'Ankur Dhatwalia',
    shortName: 'Ankur',
    email: 'dhatwaliaankur5@gmail.com',
    favicon: 'assets/brand/favicon.svg',
    ogImage: 'assets/og/site.jpg',
    avatarPhoto: 'assets/avatar/photo.jpg?v=3',
    avatarPixel: 'assets/avatar/pixel.jpg?v=3',
    searchPlaceholderHome: "Search Ankur's site…",
    searchPlaceholderSub: 'Search the site…',
    searchHint: 'Press ⌘K or / to close',
    navLinks: [
      { id: 'home', label: 'Home', href: '/' },
      { id: 'about', label: 'About', href: '/about/' },
      { id: 'writing', label: 'Writing', href: '/writing/' },
      { id: 'projects', label: 'Projects', href: '/projects/' }
    ],
    homeControls: {
      editLabel: 'Edit layout',
      replayLabel: 'Replay Gargantua',
      resetLabel: 'Reset board',
      doneLabel: 'Done'
    },
    pagesMeta: {
      home: {
        title: 'Ankur Dhatwalia | Product & Strategy',
        description: 'Ankur Dhatwalia — Aerospace Engineering at PEC, brand strategy at McCann Worldgroup, and product at Marqueting Ventures. Based in Chandigarh, India.'
      },
      about: {
        title: 'About Ankur Dhatwalia',
        description: 'About Ankur Dhatwalia — Aerospace Engineering at PEC Chandigarh, Strategy at McCann Worldgroup, and Product at Marqueting Ventures.'
      },
      writing: {
        title: 'Writing | Ankur Dhatwalia',
        description: 'Strategy case studies, brand communication scans, and product research by Ankur Dhatwalia from McCann Worldgroup and beyond.'
      },
      projects: {
        title: 'Projects | Ankur Dhatwalia',
        description: 'Products, internal platforms, and automation tools built by Ankur Dhatwalia at Marqueting Ventures and beyond.'
      }
    }
  },

  horizon: {
    copy: {
      cue: 'Scroll to enter ↓',
      skipLabel: 'Explore the Portfolio',
      replayLabel: 'Replay Gargantua',
      kicker: 'PEC Aerospace → Product',
      line1: 'Still obsessed with how things work.',
      line2Prefix: 'New launchpad:',
      line2Highlight: 'building products',
      line2Suffix: '.'
    },
    audioUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3a/ee/23/3aee2300-f6f7-a006-e20f-28092e814cbe/mzaf_1624587954644600228.plus.aac.p.m4a',
    cards: [
      { kind: 'wa', icon: 'wa', app: 'WhatsApp · 14 unread', text: 'Bro are you coming to lab or skipping?' },
      { kind: 'wa', icon: 'wa', app: 'WhatsApp · Group', text: 'Who is making the PPT tonight??' },
      { kind: 'wa', icon: 'wa', app: 'WhatsApp · Urgent', text: 'Quick call once you’re free?' },
      { kind: 'wa', icon: 'wa', app: 'WhatsApp · 68 messages', text: 'Voice note (02:41) · 4 photos' },

      { kind: 'slack', icon: 'slack', app: 'Slack · #general', text: '@here Quick sync in 5?' },
      { kind: 'slack', icon: 'slack', app: 'Slack · #strategy', text: 'Can we align on the deck before EOD?' },
      { kind: 'slack', icon: 'slack', app: 'Slack · DM', text: 'Just one small tweak on slide 4...' },
      { kind: 'slack', icon: 'slack', app: 'Slack · #product', text: 'Thoughts on this? Open to feedback' },

      { kind: 'tab', icon: 'tabs', app: '47 tabs open', text: '47 tabs open', sub: '11 YouTube essays queued' },
      { kind: 'notif', icon: 'doc', tone: 'doc', app: 'Deck_FINAL_v8_ACTUAL_FINAL.pptx', text: 'Last edited 2 mins ago' },
      { kind: 'notif', icon: 'cal', tone: 'cal', app: 'Calendar', text: 'Sync starting in 2 mins · No agenda' },
      { kind: 'notif', icon: 'mail', tone: 'mail', app: '99+ Unread', text: 'Re: Follow-up ASAP' },
      { kind: 'ig', icon: 'ig', app: 'Instagram · NOW', text: '@daily.feed · 12 unread DMs' },
      { kind: 'pill', icon: 'clock', tone: 'time', app: 'Screen Time', text: 'Screen Time', sub: '4h 12m today' },

      { kind: 'notif', icon: 'aero', tone: 'aero', app: 'Flight & Systems', text: 'Physics, trade-offs & constraints' },
      { kind: 'notif', icon: 'product', tone: 'product', app: 'Product Lens', text: 'What actually moves the user?' },

      { kind: 'reel', user: '@founders.late', caption: 'ship faster · sleep never 🚀', src: 'assets/orbit/reel-1.jpg', avatar: 'assets/apps/notion.svg', likes: '42.8K', comments: '318', audio: 'Lo-Fi Beats · Reels' },
      { kind: 'reel', user: '@midnight.desk', caption: 'coffee #4 & another figma frame ☕', src: 'assets/orbit/reel-2.jpg', avatar: 'assets/apps/dia.svg', likes: '88.1K', comments: '942', audio: 'Acoustic Morning · Reels' },
      { kind: 'reel', user: '@algo.scroll', caption: 'wait till the end for the hack 👀', src: 'assets/orbit/reel-3.jpg', avatar: 'assets/apps/podcasts.svg', likes: '19.4K', comments: '145', audio: 'Synthwave · Reels' },
      { kind: 'fb', icon: 'fb', app: 'Facebook', text: 'Campus Event — 14 unread updates' },
      { kind: 'app_tile', icon: 'ig' },
      { kind: 'app_tile', icon: 'wa' },
      { kind: 'app_tile', icon: 'slack' },
      { kind: 'win' },
      { kind: 'win' }
    ]
  },

  widgetsOrder: [
    'tile--intro',
    'tile--avatar',
    'tile--office',
    'tile--switcher',
    'tile--newsletter',
    'tile--freeform',
    'tile--photobooth',
    'tile--photos',
    'tile--spotify',
    'tile--books',
    'tile--contact',
    'tile--findmy',
    'tile--news',
    'tile--shortcut'
  ],

  widgetsVisibility: {
    'tile--intro': true,
    'tile--avatar': true,
    'tile--office': true,
    'tile--switcher': true,
    'tile--newsletter': true,
    'tile--freeform': true,
    'tile--photobooth': true,
    'tile--photos': true,
    'tile--spotify': true,
    'tile--books': true,
    'tile--contact': true,
    'tile--findmy': true,
    'tile--news': true,
    'tile--shortcut': true
  },

  widgets: {
    intro: {
      line1Prefix: 'Ankur',
      line1Muted: 'is currently',
      line2: 'obsessed over',
      line3: 'product strategy',
      paragraphsHtml: [
        'Welcome to my digital playground. I&rsquo;m studying Aerospace Engineering at PEC, which means pretending to understand rockets while actually obsessing over product and strategy &mdash; how things are built, why people buy them, and how to make them less annoying.',
        'Everything here is built to play with: explore my <a href="/projects/">projects</a>, <a href="/writing/">writing</a>, and <a href="https://ankur-dhatwalia.notion.site/" target="_blank" rel="noopener">Notion workspace</a>, or drag and rebuild my career board.',
        'I put together this bento grid of Apple-style widgets to share my <a href="/writing/">case studies</a>, <a href="/projects/">product builds</a>, and things I\'m exploring &mdash; welcome to the chaos.'
      ],
      initialThought: 'What makes a product worth using? — tap for another',
      thoughts: [
        'What makes a product worth using?',
        'Overthinking is just research that hasn’t found its deadline yet.',
        'Aerospace taught me drag is inevitable. Strategy taught me to design around it.',
        'How do people actually decide things? (Not how they say they do.)',
        'I’m not lost. I’m running several experiments at once.',
        'Good copy respects the reader’s time. Great copy rewires how they see the category.',
        'I don’t have all the answers. I have excellent follow-up questions.'
      ]
    },

    avatar: {
      pixelImg: 'assets/avatar/pixel.jpg',
      photoImg: 'assets/avatar/photo.jpg?v=3',
      memojiImg: 'assets/avatar/memoji.jpg?v=4',
      pixelAlt: 'Pixel-art portrait of Ankur',
      memojiAlt: 'Memoji of Ankur: a cartoon version of his photo',
      siriPlaceholder: 'Ask Siri…',
      looks: {
        memoji: {
          prompt: 'Turn me into a Memoji',
          done: 'Siri turned Ankur into a Memoji.',
          button: 'Ask Siri to change Ankur back to pixel art',
          label: 'Change me back'
        },
        pixel: {
          prompt: 'Change me back',
          done: 'Ankur is back to pixel art.',
          button: 'Ask Siri to turn Ankur into a Memoji',
          label: 'Memoji me'
        }
      }
    },

    office: {
      email: 'dhatwaliaankur5@gmail.com',
      calendlyUrl: 'https://calendly.com/dhatwaliaankur5/30min',
      tooltip: 'Book 30 min on Calendly',
      events: [
        { title: 'Strategy · McCann', time: 'Jul – Aug 2026' },
        { title: 'Product · Marqueting Ventures', time: 'May – Jun 2026' }
      ],
      openSlot: {
        title: 'Internships & Collabs · Chat',
        status: 'Open to exploration',
        cta: 'Let’s talk →'
      },
      footer: 'Chandigarh, India · Open to relocate or travel',
      footerSrOnly: 'for product and strategy internships'
    },

    switcher: {
      ariaLabel: 'Where to find me',
      apps: [
        {
          id: 'notion',
          label: 'Notion',
          ariaLabel: 'Notion',
          icon: 'assets/apps/notion.svg',
          padded: true,
          cards: [
            { title: "Ankur's Notion Workspace", subtitle: 'ankur-dhatwalia.notion.site', href: 'https://ankur-dhatwalia.notion.site/', external: true, icon: 'assets/apps/notion.svg' },
            { title: 'MV Impact Dashboard (85% less reporting)', subtitle: 'Product & Automation', href: '', external: false, icon: '' },
            { title: 'Apple Pay: India Market Entry', subtitle: 'Strategy & Research', href: '', external: false, icon: '' },
            { title: 'Orbital Intelligence (Pyodide Sim)', subtitle: 'satellite-orbital-intelligence.netlify.app', href: '/projects/orbital-intelligence/', external: false, icon: '' }
          ]
        },
        {
          id: 'dia',
          label: 'Dia',
          ariaLabel: 'Dia',
          icon: 'assets/apps/dia.svg',
          padded: false,
          cards: [
            { title: 'Ankur Dhatwalia (@ankurdhatwaliaa)', subtitle: 'x.com/ankurdhatwaliaa', href: 'https://x.com/ankurdhatwaliaa', external: true, icon: 'assets/apps/tabs/x.svg' },
            { title: 'GitHub (@arurana24)', subtitle: 'github.com/arurana24', href: 'https://github.com/arurana24/', external: true, emoji: '💻' },
            { title: 'LinkedIn · Ankur Dhatwalia', subtitle: 'linkedin.com/in/ankur-dhatwalia', href: 'https://www.linkedin.com/in/ankur-dhatwalia/', external: true, emoji: '💼' },
            { title: 'Coolors: Palette generator', subtitle: 'coolors.co', href: 'https://coolors.co/', external: true, icon: 'assets/apps/tabs/coolors.svg' },
            { title: 'AI UX Playground', subtitle: 'aiuxplayground.com', href: 'https://aiuxplayground.com/', external: true, icon: 'assets/apps/tabs/aiuxplayground.svg' }
          ]
        },
        {
          id: 'gumroad',
          label: 'Gumroad',
          ariaLabel: 'Gumroad',
          icon: 'assets/apps/gumroad.svg',
          padded: true,
          cards: [
            { title: 'Gumroad', subtitle: 'Coming soon', href: '', external: false, icon: 'assets/apps/gumroad.svg' }
          ]
        },
        {
          id: 'substack',
          label: 'Substack',
          ariaLabel: 'Substack',
          icon: 'assets/apps/substack.svg',
          padded: false,
          cards: [
            { title: 'Substack', subtitle: 'Coming soon', href: '', external: false, icon: 'assets/apps/substack.svg' }
          ]
        },
        {
          id: 'podcasts',
          label: 'Apple Podcasts',
          ariaLabel: 'Apple Podcasts',
          icon: 'assets/apps/podcasts.svg',
          padded: false,
          cards: [
            { title: 'Dwarkesh Podcast', subtitle: 'podcasts.apple.com/us/podcast/dwarkesh-podcast/id1516093381', href: 'https://podcasts.apple.com/us/podcast/dwarkesh-podcast/id1516093381', external: true, icon: 'assets/apps/podcasts.svg' },
            { title: 'Latent Space', subtitle: 'podcasts.apple.com/us/podcast/latent-space-the-ai-engineer-podcast/id1660443174', href: 'https://podcasts.apple.com/us/podcast/latent-space-the-ai-engineer-podcast/id1660443174', external: true, icon: 'assets/apps/podcasts.svg' },
            { title: 'No Priors', subtitle: 'podcasts.apple.com/us/podcast/no-priors-artificial-intelligence-technology-startups/id1661655381', href: 'https://podcasts.apple.com/us/podcast/no-priors-artificial-intelligence-technology-startups/id1661655381', external: true, icon: 'assets/apps/podcasts.svg' },
            { title: 'How I AI', subtitle: 'podcasts.apple.com/us/podcast/how-i-ai/id1800539150', href: 'https://podcasts.apple.com/us/podcast/how-i-ai/id1800539150', external: true, icon: 'assets/apps/podcasts.svg' },
            { title: 'Hard Fork', subtitle: 'podcasts.apple.com/us/podcast/hard-fork/id1528594034', href: 'https://podcasts.apple.com/us/podcast/hard-fork/id1528594034', external: true, icon: 'assets/apps/podcasts.svg' },
            { title: 'The Pragmatic Engineer', subtitle: 'podcasts.apple.com/us/podcast/the-pragmatic-engineer/id1768823155', href: 'https://podcasts.apple.com/us/podcast/the-pragmatic-engineer/id1768823155', external: true, icon: 'assets/apps/podcasts.svg' },
            { title: '20VC', subtitle: 'podcasts.apple.com/us/podcast/the-twenty-minute-vc-20vc-venture-capital-startup-funding/id958197775', href: 'https://podcasts.apple.com/us/podcast/the-twenty-minute-vc-20vc-venture-capital-startup-funding/id958197775', external: true, icon: 'assets/apps/podcasts.svg' },
            { title: 'Lex Fridman Podcast', subtitle: 'podcasts.apple.com/us/podcast/lex-fridman-podcast/id1434243584', href: 'https://podcasts.apple.com/us/podcast/lex-fridman-podcast/id1434243584', external: true, icon: 'assets/apps/podcasts.svg' }
          ]
        }
      ]
    },

    mindset: {
      sidebarHeading: 'Favourites',
      folderThoughts: 'Thoughts',
      folderAnkurism: 'Ankurism',
      folderSent: 'Sent',
      title: 'Mindset & Notes',
      subtitle: 'Ankur Dhatwalia · things I think about',
      ctaLabel: 'Read more',
      ctaHref: '/about/',
      modalKicker: 'Mindset & Notes',
      modalFooterLabel: 'Full story →',
      modalFooterHref: '/about/',
      notes: [
        {
          id: 'product',
          from: 'Product',
          badge: 'Lens',
          subject: 'Friction, flow, and making things easy',
          preview: 'Why do people drop off at step three? Why does a simple task take five taps? I’m drawn to things that feel easy.',
          isNew: true,
          isRead: false,
          kicker: 'Product',
          tag: 'Product · Lens',
          title: 'Friction, flow, and making things easy',
          paragraphs: [
            'I want to be the person who spots what’s annoying before anyone complains. Why do people drop off at step three? Why does a simple task take five taps? I’m drawn to things that just feel easy, and the engineer in me likes figuring out why they do.',
            'At Marqueting Ventures, I met data in its natural habitat — scattered everywhere — and helped pull 100+ partnerships, 3,000+ creators, and 150+ campaigns into one dashboard, cutting reporting effort by 85%.'
          ],
          bullets: [
            'How products actually get made from zero to useful',
            'How AI & LLM workflows can quietly save people time',
            'Spotting friction in everyday flows before users drop off'
          ]
        },
        {
          id: 'strategy',
          from: 'Strategy',
          badge: 'Lens',
          subject: 'Positioning, judgement & insights',
          preview: 'Making a call when the data is incomplete, which is always. Where does one small shift change the whole picture?',
          isNew: false,
          isRead: false,
          kicker: 'Strategy',
          tag: 'Strategy · Lens',
          title: 'Positioning, judgement & insights',
          paragraphs: [
            'I want to get good at making a call when the data is incomplete, which is always. What is everyone else overlooking? Where would one small shift change the whole picture? I like taking a messy question, picking a point of view, and being ready to change it when the facts do.',
            'At McCann Worldgroup, I worked on category research for Brillon and KFC India, plus an entry study on Apple Pay in India — learning that a sharp brief is half the job.'
          ],
          bullets: [
            'Brand strategy & consumer insight at McCann Worldgroup',
            'Case competitions: Apex, Cityscape 2.0, SRCC Case Championship, Casequest',
            'Research only matters if a team can actually act on it'
          ]
        },
        {
          id: 'ankurism',
          from: 'Ankurism',
          badge: 'Note',
          subject: 'Overthinking is just research without a deadline',
          preview: 'Aerospace taught me drag is inevitable. Strategy taught me to design around it.',
          isNew: false,
          isRead: true,
          kicker: 'Ankurism',
          tag: 'Ankurism · Note',
          title: 'Things I catch myself saying',
          paragraphs: [
            'A running collection of notes from studying Aerospace Engineering at PEC while obsessing over brands, consumer behaviour, and product craft.'
          ],
          bullets: [
            '“Overthinking is just research that hasn’t found its deadline yet.”',
            '“Aerospace taught me that drag is inevitable. Strategy taught me to design around it.”',
            '“I don’t have all the answers. I have excellent follow-up questions.”',
            '“Good copy respects the reader’s time. Great copy rewires how they see the category.”',
            '“I’m not lost. I’m running several experiments at once.”'
          ]
        },
        {
          id: 'next',
          from: 'Next',
          badge: 'Open',
          subject: 'Looking for internships in product & strategy',
          preview: 'I won’t show up with every answer. I’ll show up with good questions, energy, and willingness to build.',
          isNew: false,
          isRead: true,
          kicker: 'Next',
          tag: 'Next · Open to Exploration ✦',
          title: 'Looking for internships in product & strategy',
          paragraphs: [
            'I’m studying B.Tech Aerospace Engineering at PEC (2028) and based in Chandigarh — happy to relocate or travel for the right role.',
            'I don’t have everything figured out, and I’m okay with that. Before building something of my own, I want to see how sharp teams really work, make a few useful mistakes, and help ship things people love.'
          ],
          bullets: [
            'Open to Product, Strategy, and Consulting internships',
            'Curious, high-energy, and happy to say “let’s just try it”',
            'Reach out anytime at dhatwaliaankur5@gmail.com'
          ]
        }
      ]
    },

    freeform: {
      ariaLabel: "Freeform board: Ankur's career timeline",
      resetTitle: 'Reset the board?',
      resetBody: 'Everything goes back to how Ankur left it. Your notes, photos and drawings are removed.',
      labels: [
        { text: "ANKUR'S JOURNEY · 2024 – NOW", x: 56, y: 170 },
        { text: 'ON THE SIDE', x: 56, y: 428 }
      ],
      notes: [
        { text: 'Aerospace taught me to split big, scary problems into small ones', color: 'var(--n-blue)', x: 84, y: 14, w: 148, h: 132, fs: 12.5 },
        { text: '100+ partnerships, 3,000+ creators & 85% less manual reporting', color: 'var(--n-green)', x: 344, y: 14, w: 148, h: 132, fs: 12.5 },
        { text: 'Apple Pay India entry study, Brillon & KFC India strategy briefs', color: 'var(--n-yellow)', x: 616, y: 14, w: 148, h: 132, fs: 12.5 }
      ],
      roles: [
        { logo: 'pec', company: 'Punjab Engineering College', title: 'B.Tech Aerospace Eng.', when: '2024 – 2028 (expected)', where: 'Chandigarh, India', x: 56, y: 198, w: 204 },
        { logo: 'mv', company: 'Marqueting Ventures', title: 'Brand & Product Intern', when: 'May – Jun 2026', where: 'MV Impact Dashboard', x: 280, y: 198, w: 202 },
        { logo: 'mccann', company: 'McCann Worldgroup', title: 'Strategy & Planning Intern', when: 'Jul – Aug 2026', where: 'Brand Strategy', x: 502, y: 198, w: 204 },
        { logo: 'thf', company: 'The Himalayan Foundation', title: 'Director of Club Services', when: '2026 – 2027', where: '400+ members · PEC', x: 726, y: 198, w: 204 }
      ],
      bars: [
        { label: 'PEC Aerospace', color: 'var(--b-sky)', x: 56, y: 342, w: 212 },
        { label: 'Marqueting Ventures', color: 'var(--b-softr)', x: 280, y: 342, w: 206 },
        { label: 'McCann Worldgroup', color: 'var(--b-stacker)', x: 498, y: 342, w: 212 },
        { label: 'Himalayan Foundation', color: 'var(--b-fl2)', x: 722, y: 342, w: 214 },
        { label: 'Case Comps (Apex, SRCC, Cityscape) · AI & LangGraph Projects', color: 'var(--b-scout)', x: 280, y: 452, w: 656 }
      ],
      axis: {
        y: 386,
        x1: 36,
        x2: 964,
        ticks: [
          { x: 76, label: '2024', now: false },
          { x: 294, label: '2025', now: false },
          { x: 514, label: '2026', now: false },
          { x: 734, label: '2027', now: false },
          { x: 938, label: 'Now', now: true }
        ]
      },
      connectors: [
        'M 158 148 C 158 170, 158 178, 158 194',
        'M 418 148 C 410 170, 396 178, 384 194',
        'M 690 148 C 668 172, 636 178, 616 194'
      ]
    },

    photobooth: {
      appName: 'Photo Booth',
      icon: 'assets/apps/photobooth.svg',
      caption: 'Go on, take a selfie',
      captionSrOnly: ' in Photo Booth. Nothing is saved or uploaded',
      modalTitle: 'Photo Booth',
      permissionAlert: 'Camera access is required for Photo Booth. Please allow camera permissions.',
      filters: [
        { id: 'none', label: 'Normal', filter: 'none' },
        { id: 'thermal', label: 'Thermal', filter: 'grayscale(1) contrast(1.4) sepia(1) hue-rotate(-30deg) saturate(5)' },
        { id: 'xray', label: 'X-Ray', filter: 'invert(1) grayscale(1) contrast(1.2)' },
        { id: 'popart', label: 'Pop Art', filter: 'saturate(3) contrast(1.6) hue-rotate(60deg)' }
      ]
    },

    photos: {
      ariaLabel: 'Travel photos across India',
      slides: [
        {
          src: 'assets/photos/india-chandigarh-sukhna.jpg',
          alt: 'Warm sunset sky and golden glow across Sukhna Lake in Chandigarh',
          caption: '📍 Sukhna Lake, Chandigarh',
          device: 'Apple iPhone 15',
          lens: 'Main Camera — 26 mm f1.6',
          mp: '12',
          date: '2026-02-14'
        },
        {
          src: 'assets/photos/india-spiti.jpg',
          alt: 'Whitewashed buildings of Key Monastery perched on a rocky mountainside in Spiti Valley',
          caption: '📍 Spiti Valley, Himachal',
          device: 'Apple iPhone 15',
          lens: 'Main Camera — 26 mm f1.6',
          mp: '12',
          date: '2025-10-18'
        },
        {
          src: 'assets/photos/india-manali.jpg',
          alt: 'Red paraglider soaring past tall pine trees and snow-dusted peaks in Solang Valley',
          caption: '📍 Solang Valley, Himachal',
          device: 'Apple iPhone 15',
          lens: 'Main Camera — 26 mm f1.6',
          mp: '12',
          date: '2025-06-09'
        },
        {
          src: 'assets/photos/india-jaipur.jpg',
          alt: 'Sandstone facade of Hawa Mahal rising above Jaipur streets under bright blue sky',
          caption: '📍 Jaipur, Rajasthan',
          device: 'Apple iPhone 15',
          lens: 'Main Camera — 26 mm f1.6',
          mp: '12',
          date: '2025-03-21'
        },
        {
          src: 'assets/photos/india-udaipur.jpg',
          alt: 'Golden sunset clouds reflecting across Lake Pichola and the Lake Palace in Udaipur',
          caption: '📍 Lake Pichola, Udaipur',
          device: 'Apple iPhone 15',
          lens: 'Main Camera — 26 mm f1.6',
          mp: '12',
          date: '2025-03-24'
        },
        {
          src: 'assets/photos/india-ladakh.jpg',
          alt: 'Deep royal blue waters of Pangong Tso ringed by snow-dusted Ladakh mountains',
          caption: '📍 Pangong Tso, Ladakh',
          device: 'Apple iPhone 15',
          lens: 'Ultra Wide Camera — 13 mm f2.4',
          mp: '12',
          date: '2024-09-12'
        },
        {
          src: 'assets/photos/india-mumbai.jpg',
          alt: "Queen's Necklace promenade and Mumbai skyline glowing at blue hour along Marine Drive",
          caption: '📍 Marine Drive, Mumbai',
          device: 'Apple iPhone 15',
          lens: 'Main Camera — 26 mm f1.6',
          mp: '12',
          date: '2026-01-19'
        }
      ]
    },

    music: {
      appName: 'YouTube Music',
      playlistName: 'FOCUSED',
      playlistUrl: 'https://music.youtube.com/playlist?list=PLMtzK6-IlLmk',
      openLabel: 'Open playlist ↗',
      coverImg: 'assets/playlists/focused-cover.jpg',
      tracks: [
        { title: 'Experience (Reimagined)', artist: 'Ludovico Einaudi', duration: '6:21', color: '#2e6f4e', img: 'assets/playlists/track-1.jpg', url: 'https://music.youtube.com/watch?v=X0uOx8nj67M&list=PLMtzK6-IlLmk' },
        { title: 'Einaudi: Nuvole Bianche', artist: 'Ludovico Einaudi', duration: '5:58', color: '#28589c', img: 'assets/playlists/track-2.jpg', url: 'https://music.youtube.com/watch?v=PhXEL2FRSag&list=PLMtzK6-IlLmk' },
        { title: 'The Night We Met', artist: 'Lord Huron', duration: '3:29', color: '#1e4b45', img: 'assets/playlists/track-3.jpg', url: 'https://music.youtube.com/watch?v=90DKXLbzLto&list=PLMtzK6-IlLmk' },
        { title: 'Apocalypse', artist: 'Cigarettes After Sex', duration: '4:51', color: '#3c3c44', img: 'assets/playlists/track-4.jpg', url: 'https://music.youtube.com/watch?v=DdI598gKkKw&list=PLMtzK6-IlLmk' },
        { title: 'The Less I Know The Better', artist: 'Tame Impala', duration: '3:37', color: '#8b3366', img: 'assets/playlists/track-5.jpg', url: 'https://music.youtube.com/watch?v=PvM79DJ2PmM&list=PLMtzK6-IlLmk' },
        { title: 'Mountains', artist: 'Hans Zimmer', duration: '3:40', color: '#5d4b3c', img: 'assets/playlists/track-6.jpg', url: 'https://music.youtube.com/watch?v=arNkB9vxS3Q&list=PLMtzK6-IlLmk' },
        { title: 'Cornfield Chase', artist: 'Hans Zimmer', duration: '2:07', color: '#5d4b3c', img: 'assets/playlists/track-6.jpg', url: 'https://music.youtube.com/watch?v=7GlsxNI4LVI&list=PLMtzK6-IlLmk' }
      ]
    },

    books: {
      appName: 'Books',
      title: 'What interests me',
      subtitle: 'Product, strategy, AI & aerospace — no ratings, just rabbit holes',
      items: [
        { title: 'The Design of Everyday Things', src: 'assets/books/book-1.jpg' },
        { title: 'Zero to One', src: 'assets/books/book-2.jpg' },
        { title: 'Good Strategy Bad Strategy', src: 'assets/books/book-3.jpg' }
      ]
    },

    contact: {
      avatarImg: 'assets/avatar/photo.jpg?v=3',
      name: 'Ankur Dhatwalia',
      note: 'Product & Strategy · Always one more tab open',
      email: 'dhatwaliaankur5@gmail.com',
      actions: [
        { label: 'mail', icon: 'mail', href: 'mailto:dhatwaliaankur5@gmail.com', external: true },
        { label: 'linkedin', icon: 'linkedin', href: 'https://www.linkedin.com/in/ankur-dhatwalia/', external: true },
        { label: 'x', icon: 'x', href: 'https://x.com/ankurdhatwaliaa', external: true },
        { label: 'resume', icon: 'resume', href: 'https://drive.google.com/file/d/16wSZc6GCaNs6V7LHrFfQNWt-hkCc8W6e/view?usp=sharing', external: true }
      ]
    },

    findmy: {
      ariaLabel: "Ankur's location in Chandigarh on Apple Maps",
      mapImg: 'assets/findmy/chandigarh-apple-maps.png',
      pinImg: 'assets/avatar/photo.jpg?v=3',
      name: 'Ankur Dhatwalia',
      legal: '© Apple Maps',
      waypoints: [
        { x: 0.431, y: 0.500, label: 'Chandigarh Golf Club' },
        { x: 0.595, y: 0.690, label: 'Chandi Path · Near Sukhna' },
        { x: 0.619, y: 0.578, label: 'Sukhna Lake Coast · Sec 1' },
        { x: 0.752, y: 0.595, label: 'Chandi Path · Sukhna Coast' },
        { x: 0.875, y: 0.578, label: 'Sukhna Lake East Coast' },
        { x: 0.752, y: 0.595, label: 'Chandi Path · Sukhna Coast' },
        { x: 0.619, y: 0.578, label: 'Sukhna Lake Coast · Sec 1' },
        { x: 0.595, y: 0.690, label: 'Walking toward Golf Club' },
        { x: 0.431, y: 0.500, label: 'Chandigarh Golf Club' },
        { x: 0.302, y: 0.335, label: 'Uttar Rd & Sarovar Path' },
        { x: 0.131, y: 0.460, label: 'Sarovar Path · Sector 7' },
        { x: 0.207, y: 0.565, label: 'Sector 7C Main Road' },
        { x: 0.122, y: 0.675, label: 'Main Road · Opp. Sector 19' },
        { x: 0.207, y: 0.565, label: 'Favorite Cafe · Sector 7' },
        { x: 0.320, y: 0.695, label: 'Sector 7 Main Road' },
        { x: 0.477, y: 0.555, label: 'Heading to Golf Club' }
      ]
    },

    news: {
      href: '/about/',
      ariaLabel: 'A mind that rarely sits still',
      lightImg: 'assets/og/news-light.jpg',
      darkImg: 'assets/og/news-bg.jpg',
      source: 'Ankur Dhatwalia',
      title: 'A mind that rarely sits still — Aerospace, Strategy & Product',
      appLabel: 'Read About Me',
      appIcon: 'assets/apps/notion.svg'
    },

    shortcut: {
      modKey: '⌘',
      key: 'K',
      hint: '⌘ Control  +  K Search',
      tapLabel: 'Tap to search'
    }
  },

  notifications: {
    avatarImg: 'assets/avatar/photo.jpg?v=3',
    linkedInUrl: 'https://www.linkedin.com/in/ankur-dhatwalia/',
    scrollMusic: {
      app: 'Ankur',
      title: 'Still scrolling?',
      text: 'Go try the YouTube Music player — yes, it actually plays music.'
    },
    aboutNudge: {
      app: 'About',
      title: 'Ankur Dhatwalia',
      text: 'Wait, there’s an actual story behind the pixels. Read the 60-second version →'
    },
    writingNudge: {
      app: 'Writing',
      title: 'Field Notes',
      text: 'Liked that thought? I write longer breakdowns on creator ops & systems →'
    },
    projectsNudge: {
      app: 'Projects',
      title: 'Marqueting Ventures',
      text: 'Curious what I actually ship? 4 creator-tech builds waiting in Projects →'
    },
    linkedinNudge: {
      app: 'LinkedIn',
      title: 'Let’s Connect',
      text: 'Always down to talk product, creator tech, or random ideas. Say hi on LinkedIn →'
    },
    vibeCheck: {
      app: 'Now Playing',
      title: 'Vibe Check',
      text: 'Night mode + music on. Peak late-night browsing energy.'
    }
  },

  about: {
    appTitle: 'Notes',
    sidebarHeadingPrimary: 'iCloud',
    folderName: 'About Ankur',
    sidebarHeadingSecondary: 'On My Mac',
    quickNotesName: 'Quick Notes',
    accountName: 'Ankur Dhatwalia',
    accountAvatar: 'assets/avatar/pixel.jpg?v=3',
    profileAvatar: 'assets/avatar/pixel.jpg?v=3',
    profileAvatarAlt: 'Pixel-art portrait of Ankur Dhatwalia',
    locationBadge: 'Chandigarh, India · Open to Exploration',
    eyebrow: 'Ankur Dhatwalia',
    headline: "Hey, I'm Ankur.",
    lede: 'A mind that rarely sits still. I have a habit of thinking about things — a lot of things.',
    introParagraphsHtml: [
      'I\'m Ankur &mdash; a B.Tech Aerospace Engineering student at <a href="https://pec.ac.in/" target="_blank" rel="noopener">Punjab Engineering College (PEC)</a> (Class of 2028), a strategist, a curious product enthusiast, and someone who enjoys being around people just as much as exploring ideas.',
      'Find my workspace on <a href="https://ankur-dhatwalia.notion.site/" target="_blank" rel="noopener">Notion</a>, code on <a href="https://github.com/arurana24/" target="_blank" rel="noopener">GitHub</a>, or connect on <a href="https://www.linkedin.com/in/ankur-dhatwalia/" target="_blank" rel="noopener">LinkedIn</a> and <a href="https://x.com/ankurdhatwaliaa" target="_blank" rel="noopener">X</a>.'
    ],
    sectionsMeta: [
      { id: 'about', title: 'About', subtitle: 'A mind that rarely sits still.' },
      { id: 'background', title: 'Background', subtitle: 'Aerospace, brand strategy & product.' },
      { id: 'interests', title: 'Interests', subtitle: 'Product, strategy, AI & consulting.' },
      { id: 'current-role', title: 'Current Focus', subtitle: 'McCann, Marqueting Ventures & PEC.' },
      { id: 'skills', title: 'Skills', subtitle: 'Product, strategy, data & LangGraph.' }
    ],
    background: {
      heading: 'Background',
      paragraphsHtml: [
        'I started in aerospace engineering, a field that taught me to split a big, scary problem into small ones and stay calm when the numbers disagree. Around a wing, "close enough" is dangerous &mdash; and I still think that way, even when the problem is a brand or a user flow.',
        'From there I followed curiosity into brand strategy, digital product thinking, and national consulting case competitions (Apex, Cityscape 2.0, SRCC Case Championship, and Casequest) &mdash; always asking what everyone else is overlooking and where one small shift changes the whole picture.'
      ],
      quote: 'Aerospace taught me that drag is inevitable. Strategy taught me to design around it.'
    },
    interests: {
      heading: 'Interests & Mindset',
      introHtml: 'Two lenses shape almost everything I explore: <strong>Product</strong> (friction, flow, and spotting what\'s annoying before anyone complains) and <strong>Strategy</strong> (positioning, judgement when data is incomplete, and sharp insights).',
      tagsPrompt: 'The four words I lean on most:',
      tags: ['Curious', 'Creative', 'A Little Witty', 'People Person'],
      closingHtml: 'Right now I\'m especially curious about how products actually get made, LLM workflows and LangGraph AI tools that quietly save people time, how engineers predict where a satellite will be next, and what I\'d build for myself if I had a free week.'
    },
    currentFocus: {
      heading: 'Current Focus',
      paragraphsHtml: [
        'At <a href="https://www.mccann.com/" target="_blank" rel="noopener">McCann Worldgroup</a> as a Strategy &amp; Planning Intern, I ran competitive positioning research for Apple Pay\'s India entry (benchmarking tap-to-pay NFC against UPI) and structured research briefs for consumer brands including Brillon and KFC India.',
        'Earlier at Marqueting Ventures as a Brand Consultant &amp; Product Intern, I built the MV Impact Dashboard tracking 100+ brand partnerships, 3,000+ creators, and 150+ campaigns &mdash; cutting manual reporting effort by 85%. On campus at PEC, I serve with The Himalayan Foundation alongside a core team of seven supporting 400+ members.'
      ]
    },
    skills: {
      heading: 'Skills & Credentials',
      items: [
        'Product thinking, user friction & rapid experimentation',
        'Brand positioning, competitive & consumer research',
        'Consulting frameworks, structured problem solving & case briefs',
        'Data & analytics — Python, Power BI & KPI dashboards',
        'AI workflows — LangChain, LangGraph & LLM automation',
        'SRCC Derivative Challenge Podium · 2× PEC Achiever Award',
        'McKinsey Forward Program · Duke AI Product Management',
        'NPTEL Strategic Planning (IIT Roorkee)'
      ]
    },
    timeline: {
      heading: 'Experience & Education',
      items: [
        {
          id: 'tm-mccann',
          datetime: '2026-07',
          dateRange: 'Jul 2026 – Aug 2026',
          role: 'Strategy & Planning Intern',
          company: 'McCann Worldgroup',
          companyUrl: 'https://www.mccann.com/',
          location: 'Strategy & Research',
          detailsHtml: [
            "Conducted competitive market positioning research on Apple Pay's India entry — evaluating NFC tap-to-pay adoption vs. entrenched UPI workflows.",
            'Synthesised category insights and structured strategy research briefs across consumer accounts including Brillon and KFC India.'
          ]
        },
        {
          id: 'tm-mv',
          datetime: '2026-05',
          dateRange: 'May 2026 – Jun 2026',
          role: 'Brand Consultant – Product Intern',
          company: 'Marqueting Ventures',
          companyUrl: '',
          location: 'Product & Analytics',
          detailsHtml: [
            'Designed and shipped the MV Impact Dashboard tracking 100+ brand partnerships, 3,000+ creators, and 150+ campaigns in one reporting view.',
            'Automated recurring performance metrics, cutting manual campaign reporting time by 85%.'
          ]
        },
        {
          id: 'tm-thf',
          datetime: '2026-01',
          dateRange: '2026 – 2027',
          role: 'Director of Club Services & Sergeant at Arms',
          company: 'The Himalayan Foundation',
          companyUrl: '',
          location: 'Chandigarh',
          detailsHtml: [
            'Part of the top-7 leadership team coordinating programs, member operations, and partnerships across 400+ active members and 100+ sponsorships.'
          ]
        },
        {
          id: 'tm-pec',
          datetime: '2024-08',
          dateRange: '2024 – 2028',
          role: 'B.Tech, Aerospace Engineering',
          company: 'Punjab Engineering College (PEC)',
          companyUrl: 'https://pec.ac.in/',
          location: 'Chandigarh',
          detailsHtml: [
            'Two-time PEC Achiever Award recipient. Built <a href="/projects/orbital-intelligence/">Orbital Intelligence</a> (minor project &mdash; browser-native satellite mission design running NumPy/SciPy via Pyodide Web Workers, <a href="https://satellite-orbital-intelligence.netlify.app/" target="_blank" rel="noopener">live on Netlify</a>), competed across national strategy &amp; consulting case events (Apex, Cityscape 2.0, SRCC Case Championship, Casequest), and built multi-agent AI &amp; analytics workflows alongside coursework.'
          ]
        }
      ]
    },
    footer: {
      prompt: 'Want to talk ideas, projects or collaborate?',
      email: 'dhatwaliaankur5@gmail.com'
    }
  },

  projectsPage: {
    eyebrow: 'Products, admin desks & automation tools',
    title: 'Projects',
    avatarImg: 'assets/avatar/photo.jpg?v=3',
    backLabel: '← All projects',
    breakdownHeading: 'Case Study Breakdown',
    experimentsCard: {
      eyebrow: 'Experiments & competitions',
      title: 'Case comps, AI workflows & aerospace builds',
      items: [
        { mono: 'SR', bg: '#ffe3d6', ink: '#8a3a12', title: 'SRCC Case & Derivative Challenge', subtitle: 'Structured business & market recommendations' },
        { mono: 'AX', bg: '#dfeede', ink: '#2f5a2c', title: 'Apex & Cityscape 2.0', subtitle: 'National case competition strategy decks' },
        { mono: 'LG', bg: '#dde9ff', ink: '#1f4596', title: 'LangChain & LangGraph Agents', subtitle: 'Multi-step LLM automation workflows' },
        { mono: 'SO', bg: '#f1e1ff', ink: '#5f2c8a', title: 'Satellite Orbit & Propagation', subtitle: 'Aerospace simulation & orbital modeling at PEC' },
        { mono: 'BI', bg: '#fff1bf', ink: '#6d5300', title: 'Power BI & Python Pipelines', subtitle: 'Automated reporting and metric transformation' }
      ]
    },
    strategyDecksCard: {
      eyebrow: 'Strategy decks',
      title: '4 McCann Worldgroup research & brand case studies',
      previewUrl: '/writing/',
      image: 'assets/writing/case-apple.jpg',
      appMono: 'W',
      appName: 'Writing & Case Studies',
      appSub: 'Apple Pay, EVs, VIPShaadi & Basmati',
      ctaLabel: 'View',
      href: '/writing/'
    },
    workSection: {
      heading: "Where I've built & worked",
      rows: [
        { mono: 'MV', bg: '#c8efe8', ink: '#0d2a25', img: '', company: 'Marqueting Ventures', subtitle: 'Brand & Product Intern · May – Jun 2026', ctaLabel: 'View', href: '/projects/marqueting-ventures-platform/' },
        { mono: 'MW', bg: '#1d1d1f', ink: '#ffffff', img: '', company: 'McCann Worldgroup', subtitle: 'Strategy & Planning Intern · Jul – Aug 2026', ctaLabel: 'Read', href: '/writing/' },
        { mono: 'PEC', bg: '#dde9ff', ink: '#1f4596', img: '', company: 'Punjab Engineering College', subtitle: 'B.Tech Aerospace Engineering · 2024 – 2028', ctaLabel: 'About', href: '/about/' },
        { mono: '', bg: '#0b142c', ink: '#8fb4ff', img: 'assets/projects/oi-icon.svg', company: 'Orbital Intelligence (PEC Minor Project)', subtitle: 'Browser-native satellite mission design · Pyodide + NumPy/SciPy', ctaLabel: 'View', href: '/projects/orbital-intelligence/' },
        { mono: 'HF', bg: '#dfeede', ink: '#2f5a2c', img: '', company: 'The Himalayan Foundation', subtitle: 'Director of Club Services · 400+ members', ctaLabel: 'About', href: '/about/#timeline' }
      ]
    }
  },

  projects: [
    {
      slug: 'orbital-intelligence',
      hasStaticPage: true,
      url: '/projects/orbital-intelligence/',
      cardType: 'browser',
      cardThemeClass: 'pj-oldsite--oi',
      eyebrow: 'Aerospace & Simulation · Live on Netlify',
      title: 'Orbital Intelligence: Satellite mission design in your browser',
      name: 'Orbital Intelligence',
      stripSubtitle: 'Pyodide Web Worker · Ascent, J2, Coverage & Verdicts',
      ctaLabel: 'View',
      previewDomain: 'satellite-orbital-intelligence.netlify.app',
      image: 'assets/writing/case-orbital.jpg',
      icon: { text: '', img: 'assets/projects/oi-icon.svg', bg: '#0b142c', ink: '#ffffff', size: '44px', vtIcon: 'pj-icon-oi', vtName: 'pj-name-oi' },
      subtitle: 'Launch it. Orbit it. Understand it. — Browser-native satellite mission design powered by Python & Pyodide',
      meta: 'Aerospace & Simulation · NumPy / SciPy · Pyodide Web Worker · Plotly.js · Netlify',
      tags: ['Aerospace', 'Python', 'Pyodide', 'Plotly.js'],
      actions: [
        { label: 'Launch Live App ↗', href: 'https://satellite-orbital-intelligence.netlify.app/', external: true, primary: true },
        { label: 'Read Case Study', href: '/writing/orbital-intelligence-browser-physics/', external: false, primary: false },
        { label: 'Next: Marqueting Ventures →', href: '/projects/marqueting-ventures-platform/', external: false, primary: false }
      ],
      facts: [
        { label: 'Runtime', value: 'Pyodide', note: 'Browser Worker' },
        { label: 'Physics', value: '2-Body + J2', note: 'RK4 / DOP853' },
        { label: 'Bundle', value: '1.7 MB', note: 'Static on Netlify' },
        { label: 'Tests', value: '87 + 4', note: 'pytest & Playwright' },
        { label: 'Offline', value: 'SW Cache', note: 'Works Wi-Fi off' },
        { label: 'Accuracy', value: '<1e-4 km', note: 'Kepler vs DOP853' }
      ],
      sectionHeading: 'How It Fits Together',
      leftHtml: `<h3>End-to-end mission pipeline</h3>
<p><strong>Orbital Intelligence</strong> runs the complete mission sequence in the visitor&rsquo;s browser: <em>Launch site &rarr; 3-DOF ascent &rarr; orbit insertion &rarr; propagation (two-body + J2) &rarr; ground track &rarr; passes &amp; coverage &rarr; explainable rule-based feasibility verdict</em>.</p>
<h3>Four focused pages</h3>
<ul>
<li><strong>Mission Setup:</strong> Orbit presets, perigee/apogee or <code>a/e</code>, true or mean anomaly, ground targets, sensor swath, coverage region, and optional launch vehicle &amp; site configuration.</li>
<li><strong>Launch &amp; Orbit:</strong> Ascent telemetry, flight events, analytical &Delta;v budget, launch verdicts, 3-D ECI/ECEF orbit, ground-track map with time slider, and pass tables.</li>
<li><strong>Analyse &amp; Compare:</strong> J2 vs two-body separation, RAAN/inclination drift vs analytical equations, revisit stats, numerical validation, and Expert parameter sweeps.</li>
<li><strong>Export:</strong> Reloadable mission + results JSON, ephemeris CSV, PDF (jsPDF), and Markdown reports.</li>
</ul>
<h3>What makes the architecture clean</h3>
<p>The physics core (<code>orbital_intelligence/</code>) contains zero UI code and computes strictly in SI/km-s-rad-kg units. A thin JSON boundary (<code>oi_bridge/</code>) executes inside a dedicated <strong>Pyodide 314.0.8 Web Worker</strong>, returning Plotly JSON directly to the Vite frontend so the exact same Python engine runs identically locally and in production on Netlify.</p>`,
      rightHtml: `<h3>Why it is better than typical student/web simulators</h3>
<ul>
<li><strong>Zero-server real physics:</strong> Instead of re-implementing simplified JS approximations or paying for a Python backend, the unmodified NumPy/SciPy engine runs locally in the user&rsquo;s browser (~0.5 s demo run once loaded) and even works <strong>offline</strong> via Service Worker caching.</li>
<li><strong>Measured numerical proof, not guesses:</strong> Verified by <strong>87 pytest checks</strong> and <strong>4 Playwright E2E browser tests</strong> (including real <code>Plotly.validate</code> schema checks, offline reload, and negative-control tests) &mdash; Kepler vs DOP853 agrees within <code>&lt; 1e-4 km</code>, energy/h drift stays near <code>1e-10</code>, and J2 node drift matches closed form within <code>2%</code>.</li>
<li><strong>Third-eye defect fixes that changed real answers:</strong>
<ul>
<li><em>Chunked grid coverage (D2):</em> Stopped silently dropping time samples on fine grids, correcting demo coverage from <strong>37.6%</strong> to the true <strong>55.0%</strong>.</li>
<li><em>Dual launch azimuth branches (D3):</em> Prevented Sriharikota SSO from routing north over land &mdash; auto-picks the range-safe southern corridor (<code>199.79&deg;</code>, <code>97.80&deg;</code> inclination) and flags dog-leg requirements.</li>
<li><em>Parabolic peak pass interpolation (D4):</em> Fixed overhead <code>90&deg;</code> passes being clipped to <code>78.5&deg;</code> between time steps (now <code>&gt; 89.5&deg;</code> at 30 s and 120 s).</li>
</ul>
</li>
<li><strong>Explainable &amp; honest by design:</strong> Every metric card has an <strong>Explain</strong> drawer (definition, formula, engine function, and limits), a <strong>Beginner / Expert</strong> toggle, and documented boundaries (two-body + J2, GMST rotation, 3-DOF ascent).</li>
</ul>`,
      callout: {
        title: 'Live Deployment',
        badge: 'Netlify Static',
        bodyHtml: 'Deployed at <a href="https://satellite-orbital-intelligence.netlify.app/" target="_blank" rel="noopener">satellite-orbital-intelligence.netlify.app</a> &mdash; ~1.7 MB gzipped site with pinned Pyodide/NumPy/SciPy cached on first visit.'
      }
    },
    {
      slug: 'marqueting-ventures-platform',
      hasStaticPage: true,
      url: '/projects/marqueting-ventures-platform/',
      cardType: 'inset',
      cardThemeClass: 'pj-story--inset pj-story--wide pj-story--mv',
      eyebrow: 'Marqueting Ventures · May – Jun 2026',
      title: 'Two-sided influencer & brand studio platform connecting 3,000+ creators and 100+ brands',
      name: 'Marqueting Ventures',
      stripSubtitle: 'Creators × Brands storefront & showcase',
      ctaLabel: 'View',
      previewDomain: '',
      image: 'assets/projects/mv-card.svg',
      icon: { text: 'MV', img: '', bg: '#172724', ink: '#79e2d2', size: '', vtIcon: 'pj-icon-mv', vtName: 'pj-name-mv' },
      subtitle: 'Two-sided influencer marketing & creative studio platform',
      meta: 'May – Jun 2026 · Product & Frontend Architecture',
      tags: ['Product', 'Creators', 'Brands'],
      actions: [
        { label: 'Next: Studio Control →', href: '/projects/studio-control-admin/', external: false, primary: true },
        { label: 'Back to Projects', href: '/projects/', external: false, primary: false }
      ],
      facts: [
        { label: 'Creators', value: '3,000+', note: 'Network reach' },
        { label: 'Partnerships', value: '100+', note: 'Brand collabs' },
        { label: 'Campaigns', value: '150+', note: 'Tracked' },
        { label: 'Surfaces', value: '2', note: 'Creators × Brands' },
        { label: 'Reporting', value: '-85%', note: 'Manual effort' },
        { label: 'Year', value: '2026', note: 'May – Jun' }
      ],
      sectionHeading: 'Case Study Breakdown',
      leftHtml: `<h3>Where it is helping</h3>
<p>Before this build, Marqueting Ventures&rsquo; creator rosters, campaign proof, and brand pitches lived across disconnected slide decks and spreadsheets. The platform gives incoming brands and prospective creators one clear front door &mdash; splitting into <strong>For Creators</strong> (Creator Lounge) and <strong>For Brands</strong> (Campaign Strategy &amp; Archive).</p>
<h3>What it is doing</h3>
<p>It presents live ecosystem proof (<code>300+</code>, <code>1,000+</code>, <code>50+</code>, <code>142%</code> impact strip), routes visitors cleanly across <em>Brands</em>, <em>Creator Lounge</em>, <em>Campaign Archive</em>, <em>Insights</em>, and <em>Start a Campaign</em>, and showcases vetted creators in the <strong>Campaigns In Motion</strong> interactive bento grid across Beauty, Fashion, Lifestyle, and Wellness.</p>
<h3>What it isn&rsquo;t doing</h3>
<p>It is intentionally <strong>not</strong> an open self-serve marketplace where unvetted creators bid on brand briefs or where private client pricing is exposed publicly. Vetting, payouts, and contract approvals remain human-guided inside <a href="/projects/studio-control-admin/">Studio Control</a>.</p>`,
      rightHtml: `<h3>How it&rsquo;s making it beneficial</h3>
<p>Prospective brands can immediately verify category credibility and inspect active creator aesthetics before booking a discovery call, while creators see clear portfolio positioning instead of cold-DMing an agency inbox.</p>
<h3>How it has made everything beneficial</h3>
<p>Paired with the internal admin desk and automated reporting tools, the platform unified <strong>100+ brand partnerships, 3,000+ creators, and 150+ campaigns</strong> under one coherent product ecosystem &mdash; turning agency credentials into an always-on growth asset.</p>`,
      callout: {
        title: 'Key Design Choice',
        badge: 'Creators × Brands',
        bodyHtml: 'Splitting the hero down the middle lets two completely different audiences self-select in under 3 seconds without diluting either value proposition.'
      }
    },
    {
      slug: 'studio-control-admin',
      hasStaticPage: true,
      url: '/projects/studio-control-admin/',
      cardType: 'band',
      cardThemeClass: 'pj-story--band pj-story--sc',
      eyebrow: 'Platform Core v6.4 · Admin',
      title: 'Real-time operations command center for campaigns & creator vetting',
      name: 'Studio Control',
      stripSubtitle: 'Internal operations & pipeline desk',
      ctaLabel: 'View',
      previewDomain: '',
      image: 'assets/projects/sc-card.svg',
      icon: { text: 'SC', img: '', bg: '#181a18', ink: '#9be8d8', size: '', vtIcon: 'pj-icon-sc', vtName: 'pj-name-sc' },
      subtitle: 'Platform Core v6.4 — Real-time operations & vetting desk',
      meta: 'May – Jun 2026 · Admin Workspace & Database Pipelines',
      tags: ['Admin', 'Operations', 'Workflow'],
      actions: [
        { label: 'Next: IG Metric Matrix →', href: '/projects/instagram-metric-matrix/', external: false, primary: true },
        { label: 'Back to Projects', href: '/projects/', external: false, primary: false }
      ],
      facts: [
        { label: 'Version', value: 'v6.4', note: 'Platform Core' },
        { label: 'Backend', value: 'Live Sync', note: 'Real-time pipeline' },
        { label: 'Modules', value: '6', note: 'Admin views' },
        { label: 'Access', value: 'RBAC', note: 'Super Admin' },
        { label: 'Intake', value: 'Live', note: 'Creator queue' },
        { label: 'Year', value: '2026', note: 'May – Jun' }
      ],
      sectionHeading: 'Case Study Breakdown',
      leftHtml: `<h3>Where it is helping</h3>
<p>Agency operations slow down when campaign briefs, creator applications, journal insights, and inbound brand leads live across WhatsApp threads, Google Forms, and separate sheets. <strong>Studio Control</strong> centralizes all internal workflows in one authenticated super-admin desk.</p>
<h3>What it is doing</h3>
<p>It connects to real-time database pipelines (Live Activity Stream Node) and surfaces six core modules: <em>Overview Dashboard</em>, <em>Manage Campaigns</em>, <em>Creator Lounge Desk</em>, <em>Journal Articles</em>, <em>Inbound Applications</em>, and <em>Platform Tools Engine</em> &mdash; including an Inbound Intake Queue for processing pending creator profiles.</p>
<h3>What it isn&rsquo;t doing</h3>
<p>It is <strong>not</strong> a raw social-media scraper or automated ad-bidding engine, and it doesn&rsquo;t expose unverified creator profiles onto the public website automatically. Every inbound profile passes through a manual validation loop before going live.</p>`,
      rightHtml: `<h3>How it&rsquo;s making it beneficial</h3>
<p>The team gets instant visibility into Live Campaigns, Vetted Creators, Journal Insights, and New Brand Leads from one screen, eliminating status-check meetings and manual copy-pasting between intake forms and the public site.</p>
<h3>How it has made everything beneficial</h3>
<p>By linking the public <a href="/projects/marqueting-ventures-platform/">Marqueting Ventures platform</a> directly to a structured operations core, creator onboarding and campaign publishing became repeatable, auditable, and fast enough to scale past 3,000+ creators.</p>`,
      callout: {
        title: 'Architecture Highlight',
        badge: 'Live Sync',
        bodyHtml: 'A dedicated <code>Platform Tools Engine</code> tab bridges the operations desk directly to the automated Instagram and YouTube analytics scrapers.'
      }
    },
    {
      slug: 'instagram-metric-matrix',
      hasStaticPage: true,
      url: '/projects/instagram-metric-matrix/',
      cardType: 'band',
      cardThemeClass: 'pj-story--band pj-story--ig',
      eyebrow: 'Meta API + Streamlit · Tool',
      title: 'Cutting Instagram campaign reporting effort by 85%',
      name: 'Campaign Metric Matrix',
      stripSubtitle: 'Reel tracker & 10-video creator auditor',
      ctaLabel: 'View',
      previewDomain: '',
      image: 'assets/projects/ig-card.svg',
      icon: { text: 'IG', img: '', bg: '#0d2a25', ink: '#ffffff', size: '', vtIcon: 'pj-icon-ig', vtName: 'pj-name-ig' },
      subtitle: 'Instagram Meta API scraper, ER%/CPV/CPE calculator & Creator Auditor',
      meta: 'May – Jun 2026 · Python · Streamlit · Meta API',
      tags: ['Python', 'Streamlit', 'Meta API'],
      actions: [
        { label: 'Open App ↗', href: 'https://instagram-scrapper-marqueting-ventures.streamlit.app', external: true, primary: true },
        { label: 'Next: YouTube Auditor →', href: '/projects/youtube-metrics-auditor/', external: false, primary: false }
      ],
      facts: [
        { label: 'Effort', value: '-85%', note: 'Manual reporting' },
        { label: 'Modes', value: '2', note: 'Tracker & Auditor' },
        { label: 'Input', value: '.xlsx', note: 'Up to 200MB' },
        { label: 'Audit Depth', value: '10', note: 'Recent reels/creator' },
        { label: 'API', value: 'Meta', note: 'Live metrics' },
        { label: 'Year', value: '2026', note: 'May – Jun' }
      ],
      sectionHeading: 'Case Study Breakdown',
      leftHtml: `<h3>Where it is helping</h3>
<p>Influencer teams normally spend hours opening dozens of Instagram Reel links one by one to copy views, likes, comments, and calculate engagement rates and cost efficiency in Excel. This tool automates the entire post-campaign reporting and pre-campaign creator vetting loop.</p>
<h3>What it is doing</h3>
<p>Built on Streamlit + Meta APIs with two dedicated modules:</p>
<ul>
<li><strong>Tool 1 &mdash; Campaign Tracker (Single URL Ingestion):</strong> Ingests an <code>.xlsx</code> sheet of video links and runs configurable toggles for Reel ID &amp; handle, creator metadata, likes, comments, views, asset type, publication timestamp, Engagement Rate (ER%), Like/Views ratio, and CPV/CPE when a <code>Cost</code> column is provided.</li>
<li><strong>Tool 2 &mdash; Creator Auditor (Batch Handle Timeline Harvester):</strong> Takes a sheet with a <code>Profile Link</code> column and automatically extracts the <strong>10 most recent chronological videos per creator</strong> with live metric distributions.</li>
</ul>
<h3>What it isn&rsquo;t doing</h3>
<p>It is <strong>not</strong> storing private creator passwords, bypassing private accounts, or auto-negotiating creator fees. It reads public/API-accessible campaign links and recent post distributions strictly to replace manual spreadsheet copy-paste.</p>`,
      rightHtml: `<h3>How it&rsquo;s making it beneficial</h3>
<p>Campaign managers toggle only the columns they need, upload their existing Excel tracker, and get standardized, formula-verified ER%, Like/View ratios, CPV, and CPE back in minutes instead of half a workday.</p>
<h3>How it has made everything beneficial</h3>
<p>Across <strong>150+ campaigns and 3,000+ creators</strong>, the matrix cut manual reporting effort by <strong>85%</strong>, standardized client-ready reporting decks, and gave strategists reliable 10-post historical averages before shortlisting creators.</p>`,
      callout: {
        title: 'Two-in-One Workflow',
        badge: 'Tracker + Auditor',
        bodyHtml: 'Combining pre-campaign creator auditing (Tool 2) and post-campaign ROI reporting (Tool 1) in one Streamlit app meant the team only needed one link.'
      }
    },
    {
      slug: 'youtube-metrics-auditor',
      hasStaticPage: true,
      url: '/projects/youtube-metrics-auditor/',
      cardType: 'band',
      cardThemeClass: 'pj-story--band pj-story--yt',
      eyebrow: 'YouTube API + Streamlit · Tool',
      title: 'Automated YouTube video tracker & channel benchmark auditor',
      name: 'YouTube Metrics Auditor',
      stripSubtitle: 'Campaign links & channel averages',
      ctaLabel: 'View',
      previewDomain: '',
      image: 'assets/projects/yt-card.svg',
      icon: { text: 'YT', img: '', bg: '#ff2d2d', ink: '#ffffff', size: '', vtIcon: 'pj-icon-yt', vtName: 'pj-name-yt' },
      subtitle: 'Automated YouTube campaign link tracker & channel benchmark auditor',
      meta: 'Jun 2026 · Python · Streamlit · YouTube Data',
      tags: ['Python', 'Streamlit', 'YouTube API'],
      actions: [
        { label: 'Open App ↗', href: 'https://youtube-scrapper-marqueting-ventures.streamlit.app', external: true, primary: true },
        { label: 'Back to Projects', href: '/projects/', external: false, primary: false }
      ],
      facts: [
        { label: 'Modes', value: '2', note: 'Video & Channel' },
        { label: 'Input', value: '.xlsx', note: 'Campaign sheet' },
        { label: 'Config', value: 'Flexible', note: 'Custom column' },
        { label: 'Focus', value: 'ROI', note: 'Views & averages' },
        { label: 'Host', value: 'Cloud', note: 'Streamlit App' },
        { label: 'Year', value: '2026', note: 'June' }
      ],
      sectionHeading: 'Case Study Breakdown',
      leftHtml: `<h3>Where it is helping</h3>
<p>Long-form YouTube integrations and Shorts campaigns require tracking both individual sponsored video links and a creator&rsquo;s baseline channel averages. This tool eliminates manual YouTube Studio / channel-tab checking for the strategy and partnerships team.</p>
<h3>What it is doing</h3>
<p>Built as a companion Streamlit app to the Instagram Matrix, it supports two focused modes:</p>
<ul>
<li><strong>Track Specific Campaign Video Links:</strong> Point it at any column name (e.g. <code>Video Link</code>) inside an uploaded <code>.xlsx</code> campaign tracker and pull live video metrics in bulk.</li>
<li><strong>Get Average Channel Metrics of YouTubers:</strong> Benchmark a creator&rsquo;s typical channel performance so partnerships aren&rsquo;t priced off a single viral outlier.</li>
</ul>
<h3>What it isn&rsquo;t doing</h3>
<p>It is <strong>not</strong> accessing private YouTube Studio revenue dashboards or scraping gated membership videos, and it doesn&rsquo;t lock teams into a rigid spreadsheet template &mdash; users simply type their existing column header name.</p>`,
      rightHtml: `<h3>How it&rsquo;s making it beneficial</h3>
<p>Because column targets are configurable at runtime, account managers don&rsquo;t have to reformat client spreadsheets before running an audit. Upload the sheet, enter the column name, and get clean numbers.</p>
<h3>How it has made everything beneficial</h3>
<p>Together with the Instagram Matrix, Studio Control, and the main MV platform, it closed the loop across <strong>both short-form Reels and long-form YouTube</strong> &mdash; giving Marqueting Ventures fast, consistent, cross-platform reporting across 100+ brand partnerships.</p>`,
      callout: {
        title: 'Zero-Friction UX',
        badge: 'Custom Column Targets',
        bodyHtml: 'Letting operators type their own column header (<code>Video Link</code>) removed the #1 adoption friction with internal Excel tools: reformatting sheets.'
      }
    }
  ],

  writingPage: {
    eyebrow: 'Writing & Case Studies',
    title: 'Strategy case studies, brand scans, and product teardowns.',
    ledeHtml: 'Research decks, brand scans, and product case studies from McCann Worldgroup and Marqueting Ventures (May &ndash; November 2026). More notes live in my <a href="https://ankur-dhatwalia.notion.site/" target="_blank" rel="noopener">Notion workspace</a>.',
    quoteTile: {
      label: 'From the McCann desk',
      text: '“Research is useless if nobody can act on it. Strategy is picking a point of view when the data is incomplete.”',
      ctaLabel: 'Read Apple in India: Pay, NFC and Siri AI ↗',
      href: '/writing/apple-in-india-pay-nfc-siri-ai/',
      topics: ['strategy']
    },
    archiveHeading: 'All Case Studies',
    archiveStatus: '7 case studies, newest first (May – November 2026)',
    archiveYear: '2026',
    moreHeading: 'More case studies',
    viewAllLabel: 'View all →',
    backLabel: '← All writing',
    newsCard: {
      label: 'Stay in touch',
      text: 'Always thinking about product, strategy, and how brands land in India.',
      emailNote: 'Say hello at dhatwaliaankur5@gmail.com',
      ctaLabel: 'Email Ankur',
      ctaHref: 'mailto:dhatwaliaankur5@gmail.com'
    }
  },

  writings: [
    {
      slug: 'apple-in-india-pay-nfc-siri-ai',
      hasStaticPage: true,
      url: '/writing/apple-in-india-pay-nfc-siri-ai/',
      layout: 'hero',
      label: 'Featured · Strategy & Product · 1 Aug 2026',
      eyebrow: 'Case Study · McCann Worldgroup',
      title: 'Apple in India: Pay, NFC and Siri AI',
      summary: "Can the iPhone become India's hub for payments and everyday AI, in a market where UPI has already won payments?",
      heroSub: "Can the iPhone become India's hub for payments and everyday AI? A 17-slide strategic breakdown covering Apple Pay's Axis launch, fee economics, open NFC, and Siri AI across 9 Indian languages. 8 min read · 1 August 2026",
      archiveCategory: 'Strategy & Product',
      shortDate: '1 Aug',
      dateIso: '2026-08-01',
      dateDisplay: '1 August 2026',
      readTime: '8 min read',
      year: '2026',
      topics: ['strategy', 'product'],
      tags: ['Strategy', 'Product', 'Fintech & AI'],
      image: 'assets/writing/case-apple.jpg',
      imageAlt: 'Apple iPhone and iPad hardware',
      author: 'Ankur Dhatwalia',
      authorImg: 'assets/avatar/photo.jpg?v=3',
      shareXText: 'Apple in India: Pay, NFC and Siri AI by @ankurdhatwaliaa',
      extraLinks: [],
      bodyHtml: `<p>Apple Pay arrived in India twelve years after its US debut &mdash; as a credible premium wedge, not yet a mass-market play. This case study examines how Apple&rsquo;s hardware base, biometric card tokenisation, open NFC access, and multilingual Siri AI fit together.</p>
<h2>01 &middot; Executive Summary: A Premium Wedge</h2>
<p>Three moves landed almost simultaneously across India&rsquo;s Apple ecosystem:</p>
<ul>
<li><strong>Payments (Apple Pay):</strong> Launched 30 September 2026 with Axis Bank Visa and Mastercard credit cards only &mdash; no RuPay, no UPI.</li>
<li><strong>Platform (Open NFC):</strong> India is on Apple&rsquo;s eligible list of 49 territories for third-party tap-to-pay apps from iOS 26, though no Indian third-party launches are confirmed yet.</li>
<li><strong>Intelligence (Siri AI):</strong> In beta with iOS 27, Siri AI understands English mixed with nine Indian languages (Hindi, Bangla, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu), while replying in English.</li>
</ul>
<blockquote>The next 12 months hinge on three things: more issuing banks, UPI or RuPay support, and Indic voice replies.</blockquote>
<h2>02 &middot; Starting Position &amp; Market Context</h2>
<p>India is already Apple&rsquo;s <strong>fourth-largest iPhone market</strong> behind the US, China, and Japan, with <strong>3.45M iPhones shipped in Q2 2026</strong> and a <strong>28% share of India&rsquo;s smartphone value</strong> in 2025 (up from 23%). Roughly <strong>25% of the world&rsquo;s iPhones</strong> are now made in India, projected to reach 30&ndash;35% within five years. Still, Apple holds only ~10% of India&rsquo;s smartphone units versus 50&ndash;60% in Japan.</p>
<p>Meanwhile, <strong>UPI sets the rules of the game</strong>: 25.47 billion transactions in October 2026 (worth ₹31.5 lakh crore, ~84% of digital payment volume). Apple Pay is card-based, addressing India&rsquo;s pool of 122.9M credit cards (where Axis Bank holds ~16.3M). On top of that, NPCI announced <strong>UPI Tap &amp; Pay</strong> on 14 September 2026 &mdash; tap an NFC phone on a terminal with no UPI PIN for small payments.</p>
<h2>03 &middot; Launch Coverage &amp; Fee Economics</h2>
<table>
<thead><tr><th>Dimension</th><th>Live at launch</th><th>Not yet available</th></tr></thead>
<tbody>
<tr><td>Issuers</td><td>Axis Bank only</td><td>HDFC Bank, ICICI Bank, SBI Card</td></tr>
<tr><td>Networks</td><td>Visa &amp; Mastercard</td><td>RuPay (even Axis-issued)</td></tr>
<tr><td>Products</td><td>Credit cards</td><td>Debit cards &amp; UPI</td></tr>
<tr><td>Devices</td><td>iPhone, iPad, Apple Watch</td><td>Mac (coming later)</td></tr>
</tbody>
</table>
<p>Why the narrow launch? <strong>Interchange economics.</strong> Payments-layer margin sits at roughly <strong>0.4&ndash;0.5% per transaction</strong>, and Apple&rsquo;s reported fee of <strong>0.15&ndash;0.20%</strong> eats 30&ndash;50% of that margin. Large Indian banks pushed back for ~0.10%, while Apple held firm to global terms knowing affluent iPhone owners hold the exact premium cards banks want.</p>
<h2>04 &middot; The Three-Layer Flywheel</h2>
<p>Local manufacturing lowers the cost of premium iPhones; Wallet and Siri AI make the ecosystem harder to leave; and both raise upgrade demand for AI-capable iPhones (iPhone 15 Pro or newer). Rather than charging a standalone Indian AI subscription, Apple is far more likely to monetise Siri AI through <strong>iCloud+ tiers and hardware upgrades</strong>.</p>
<h2>05 &middot; Next Moves &amp; Seven Signposts to Watch</h2>
<ul>
<li><strong>Banks:</strong> Join early for high-spend cardholders while negotiating fees against interchange.</li>
<li><strong>Fintech &amp; UPI apps:</strong> Apply for Apple&rsquo;s NFC &amp; SE entitlement now (Paytm, PhonePe, CRED) and plan iPhone tap-to-pay alongside NPCI&rsquo;s Tap &amp; Pay.</li>
<li><strong>Apple:</strong> Add RuPay and UPI, onboard HDFC/ICICI/SBI Card, and extend Siri AI spoken replies into Hindi and regional languages.</li>
</ul>
<p><strong>Key signposts over the next 12 months:</strong> second issuer joining, RuPay/UPI support, third-party NFC apps going live, NPCI Tap &amp; Pay coexistence, Siri AI replies beyond English, paid AI tier pricing, and festive-quarter shipments pushing India toward #3.</p>`
    },
    {
      slug: 'evs-india-global-brand-scan',
      hasStaticPage: true,
      url: '/writing/evs-india-global-brand-scan/',
      layout: 'card',
      label: 'Brand Scan · 22 Jul 2026',
      eyebrow: 'Brand Comp Scan · McCann Worldgroup',
      title: 'EVs (India + Global): Research & Brand Comp Scan',
      summary: 'Mapping how 12 Indian and global OEMs sell electric mobility — from overcoming range anxiety to staging pure luxury desire.',
      heroSub: '',
      archiveCategory: 'Brand Scan',
      shortDate: '22 Jul',
      dateIso: '2026-07-22',
      dateDisplay: '22 July 2026',
      readTime: '9 min read',
      year: '2026',
      topics: ['strategy', 'brand'],
      tags: ['Strategy', 'Brand Scan', 'Automotive'],
      image: 'assets/writing/case-ev.jpg',
      imageAlt: 'Electric vehicle charging',
      author: 'Ankur Dhatwalia',
      authorImg: 'assets/avatar/photo.jpg?v=3',
      shareXText: 'EVs (India + Global) Brand Comp Scan by @ankurdhatwaliaa',
      extraLinks: [],
      bodyHtml: `<p>India&rsquo;s EV market has scaled from roughly 50,000 annual sales in 2016 to 2.08 million in 2024. Backed by the ₹10,900 crore PM E-DRIVE scheme (including ₹4,391 crore for 14,028 e-buses and ₹2,000 crore for public charging), India&rsquo;s EV story has shifted from &ldquo;why EV?&rdquo; to how quickly the ecosystem can normalise ownership.</p>
<blockquote>In India, EV advertising is less about evangelising sustainability and more about making electric feel usable, believable, and socially normal.</blockquote>
<h2>01 &middot; India vs Global EV Storytelling</h2>
<p>Across 12 brands scanned, communication splits sharply by category maturity:</p>
<table>
<thead><tr><th>Lens</th><th>India</th><th>Global</th></tr></thead>
<tbody>
<tr><td>Category stage</td><td>Category-conversion: proving EVs are worth switching into from ICE</td><td>Category-selection: proving why one EV is more desirable than another</td></tr>
<tr><td>Competitive frame</td><td>EV vs ICE (practicality, ownership ease, everyday fit)</td><td>EV vs EV (distinction, taste, brand world-building)</td></tr>
<tr><td>Dominant cues</td><td>Trust, comfort, family utility, familiarity</td><td>Design, individuality, cultural sophistication, desire</td></tr>
<tr><td>Strategic priority</td><td>Make EVs feel easy enough to adopt</td><td>Make one EV feel more worth choosing</td></tr>
</tbody>
</table>
<h2>02 &middot; How 12 Brands Map Across Territories</h2>
<ul>
<li><strong>Maruti Suzuki (Mass Legitimacy):</strong> <em>&ldquo;India goes electric&rdquo;</em> / <em>&ldquo;Spark Your Imagination&rdquo;</em> &mdash; frames EV adoption as a broad-based national mobility shift capable beyond city limits.</li>
<li><strong>Mahindra (Future Tech):</strong> <em>&ldquo;Unlimit Love&rdquo;</em> / <em>&ldquo;Bold Meets Legend&rdquo;</em> &mdash; codes EVs as cockpit-dramatic, screen-first tech objects alongside jets and Batman-edition SUV silhouettes.</li>
<li><strong>Tata Motors (Humanised Utility):</strong> <em>&ldquo;it&rsquo;s a chill car&rdquo;</em> / <em>&ldquo;For those ahead of the curve&rdquo;</em> &mdash; normalises EVs through passenger warmth, city ease, and everyday family purchase comfort.</li>
<li><strong>MG Motor (Urban Smart &amp; Accessible Premium):</strong> From <em>&ldquo;EV Sahi Hai&rdquo;</em> myth-busting and <em>&ldquo;Live Business Class&rdquo;</em> (Windsor EV) to <em>&ldquo;The Street Smart Car&rdquo;</em> and <em>&ldquo;CUT THE CRAP&rdquo;</em> (Comet EV).</li>
<li><strong>Hyundai &amp; Kia (Equity Transfer vs Design):</strong> Hyundai transfers existing SUV trust (<em>&ldquo;Electric is now CRETA&rdquo;</em>), while Kia blends family reassurance with futuristic design (<em>&ldquo;It&rsquo;s an E.We&rdquo;</em>, <em>&ldquo;Move in new light&rdquo;</em>).</li>
<li><strong>VinFast &amp; BYD (Aspiration + Proof):</strong> VinFast pairs BNCAP/468 km proof (<em>&ldquo;Sleek and Smart&rdquo;</em>) with thriller energy (<em>&ldquo;The Electric Chase&rdquo;</em>); BYD balances family MPV comfort (eMAX 7) with cinematic global poise (<em>&ldquo;Technology drives Elegance&rdquo;</em>).</li>
<li><strong>Volvo, BMW, Mercedes-Benz, Porsche &amp; Tesla (Global Premium):</strong> Scandinavian minimalism &amp; 360&deg; sensing (Volvo), full-fleet legitimacy &amp; lifestyle dreams (BMW), sensory in-cabin cocooning (Mercedes-Benz), performance pedigree (Porsche), and default category inevitability (Tesla).</li>
</ul>
<h2>03 &middot; Strategic Takeaways</h2>
<p>EV communication has shifted from category evangelism to <strong>value translation</strong>: technology now functions as a permission structure that gives consumers rational confidence while letting brands ladder up into emotional desire. The clearest whitespace belongs to brands that make EVs feel <strong>both emotionally desirable and practically unquestionable</strong>.</p>`
    },
    {
      slug: 'vipshaadi-hni-matrimony',
      hasStaticPage: true,
      url: '/writing/vipshaadi-hni-matrimony/',
      layout: 'card',
      label: 'Consumer Insight · 8 Jul 2026',
      eyebrow: 'Consumer Profiling · McCann Worldgroup',
      title: 'VIPShaadi: HNI Matrimony Comp Scan & Consumer Profiling',
      summary: "Why high-net-worth matchmaking isn't solving for access — it's solving for assurance, filtering, and reputation protection.",
      heroSub: '',
      archiveCategory: 'Consumer Insight',
      shortDate: '8 Jul',
      dateIso: '2026-07-08',
      dateDisplay: '8 July 2026',
      readTime: '8 min read',
      year: '2026',
      topics: ['strategy', 'consumer', 'product'],
      tags: ['Strategy', 'Consumer Insight', 'Product'],
      image: 'assets/writing/case-vipshaadi.jpg',
      imageAlt: 'Indian luxury wedding celebration',
      author: 'Ankur Dhatwalia',
      authorImg: 'assets/avatar/photo.jpg?v=3',
      shareXText: 'VIPShaadi HNI Matrimony Case Study by @ankurdhatwaliaa',
      extraLinks: [],
      bodyHtml: `<p>Historically, a marriage bureau was a match provider. Today, a premium matchmaker is <strong>trust infrastructure</strong>. Across 11 Indian HNI matchmaking platforms and global membership benchmarks like Raya and The League, the real shift is clear: consumers aren&rsquo;t paying to meet more people &mdash; they are paying to reduce uncertainty, effort, and social risk.</p>
<blockquote>The category is not moving toward better matchmaking. It is moving toward better filtering.</blockquote>
<h2>01 &middot; The Competitive Landscape</h2>
<ul>
<li><strong>VIPShaadi (Shaadi.com):</strong> <em>&ldquo;No.1 Matchmaking Service for Elites&rdquo;</em> &mdash; concierge-led, advisor-mediated introductions and assured meetings for affluent families and high-achieving singles.</li>
<li><strong>Elite Matrimony (Matrimony.com):</strong> <em>&ldquo;Confidentially Yours&rdquo;</em> &mdash; relationship-manager-led curation for NRIs and affluent families, leaning heavily on privacy and family decision-makers.</li>
<li><strong>Vows for Eternity:</strong> <em>&ldquo;Premium. Confidential. Bespoke.&rdquo;</em> &mdash; tiered offline/high-touch memberships speaking directly to progressive, globally mobile individuals while respecting family values.</li>
<li><strong>MatchMe &amp; Verona Matchmaking:</strong> Boutique human-led curation paired with psychometric screening and selective onboarding.</li>
<li><strong>IITIIMShaadi, Elite Bandhan, Wedding Tales, Jeevansaathi Premier &amp; Independent Bureaus (Priya Shah, Ultra Rich Match):</strong> From alumni-credential filtering to 3&ndash;5 hyper-curated RM matches and ultra-HNI manual curation.</li>
</ul>
<h2>02 &middot; HNI-Specific Truths &amp; Value Exchange</h2>
<table>
<thead><tr><th>What Clients Pay For</th><th>What They Are Actually Buying</th></tr></thead>
<tbody>
<tr><td>Matchmaking</td><td>Risk reduction</td></tr>
<tr><td>Curated profiles</td><td>Decision simplification</td></tr>
<tr><td>Verification</td><td>Trust</td></tr>
<tr><td>Privacy</td><td>Reputation protection</td></tr>
<tr><td>Relationship manager</td><td>Delegated search</td></tr>
<tr><td>Exclusivity</td><td>Social signaling</td></tr>
</tbody>
</table>
<p>For HNI families, reputation is an asset that needs protection, wealth attracts opportunistic attention, time is scarce, and failed introductions carry real social consequences. Privacy without isolation &mdash; exploring discreetly without profiles circulating freely &mdash; is often more valuable than raw database access.</p>
<h2>03 &middot; The Shift Across Three Eras</h2>
<ul>
<li><strong>Marriage Bureau Era:</strong> Family is customer; bride/groom is participant. Decision-making sits with parents.</li>
<li><strong>Portal / Swiping Era:</strong> Family and individual share decision power.</li>
<li><strong>Premium Matchmaking Era:</strong> The <strong>individual initiates</strong> and the <strong>family validates</strong> &mdash; shifting language from <em>&ldquo;suitable alliance &amp; biodata&rdquo;</em> to <em>&ldquo;lifestyle, ambition, values &amp; compatibility&rdquo;</em>.</li>
</ul>
<p>Just as Raya proved that affluent consumers pay a premium not for access to more people but for access to the <em>right people in the right environment</em>, the future winner in Indian HNI matrimony won&rsquo;t be the platform with the most profiles &mdash; it will be the platform with the <strong>highest quality and strongest trust architecture</strong>.</p>`
    },
    {
      slug: 'basmati-rice-brand-scan',
      hasStaticPage: true,
      url: '/writing/basmati-rice-brand-scan/',
      layout: 'card',
      label: 'Brand Scan · 18 Jun 2026',
      eyebrow: 'Brand Comp Scan · McCann Worldgroup',
      title: 'Basmati Rice (India + Global): Aeroplane Rice & Category Scan',
      archiveTitle: 'Basmati Rice (India + Global): Aeroplane Rice & Brand Comp Scan',
      summary: "How India's ₹50,138 Crore Basmati industry is moving from loose commodity trading to packaged FMCG brand equity.",
      heroSub: '',
      archiveCategory: 'Brand Scan',
      shortDate: '18 Jun',
      dateIso: '2026-06-18',
      dateDisplay: '18 June 2026',
      readTime: '6 min read',
      year: '2026',
      topics: ['strategy', 'brand', 'consumer'],
      tags: ['Strategy', 'Brand Scan', 'FMCG'],
      image: 'assets/writing/case-basmati.jpg',
      imageAlt: 'Basmati rice grains',
      author: 'Ankur Dhatwalia',
      authorImg: 'assets/avatar/photo.jpg?v=3',
      shareXText: 'Basmati Rice Brand Comp Scan by @ankurdhatwaliaa',
      extraLinks: [],
      bodyHtml: `<p>India&rsquo;s Basmati rice market has scaled into a global powerhouse, with exports reaching <strong>6.52 million MTs in 2025&ndash;26</strong> valued at <strong>₹50,138 Crores ($5.67 billion)</strong> across key destinations including Saudi Arabia, Iran, Iraq, and the UAE. The category is structurally shifting from selling grain length to building packaging innovation and brand equity.</p>
<blockquote>In India, Basmati advertising is less about evangelising the grain and more about moving consumers from loose (khulla) unbranded rice to packaged, socially normal everyday luxury.</blockquote>
<h2>01 &middot; Brand Communication Deconstruction</h2>
<table>
<thead><tr><th>Brand</th><th>Communication Territory</th><th>Main Line</th></tr></thead>
<tbody>
<tr><td><strong>Aeroplane Rice (ACJK Exports)</strong></td><td>Non-negotiable everyday taste &amp; family lunch enjoyment (&ldquo;skipping the interview&rdquo; / sister tasting)</td><td><em>Aeroplane Basmati Rice Taste the best</em></td></tr>
<tr><td><strong>India Gate (KRBL)</strong></td><td>Non-negotiable family care, mother-child dining, and Indian values of sharing</td><td><em>Banaiye Har Pal Classic / Aaiye India ka Swaad chakte hai</em></td></tr>
<tr><td><strong>Daawat (LT Foods)</strong></td><td>Elevating rice from side dish to hero (&ldquo;Chawal Rajma&rdquo;) &amp; fine-dine hospitality</td><td><em>Har Dish ko Banaye very-very nice / Bring out Your Finest</em></td></tr>
<tr><td><strong>Kohinoor (Adani Wilmar)</strong></td><td>Signature aroma delicacy &amp; effortless one-stop Biryani Kit hosting</td><td><em>Khushboo Kuch Khaas / Aasani se banaiye Taarefe paaiye</em></td></tr>
<tr><td><strong>Lal Qilla (Amar Singh Chawal Wala)</strong></td><td>Deep-rooted multigenerational trust between grandfather, mother, and son</td><td><em>Always Popular Across Generations</em></td></tr>
<tr><td><strong>Zeeba (Supple Tek)</strong></td><td>High-stakes dinner hosting &amp; nostalgic summer-holiday family memories</td><td><em>Khaas Mauko ki Khubsurat Taiyaari</em></td></tr>
</tbody>
</table>
<h2>02 &middot; Strategic Takeaway for Aeroplane Rice</h2>
<p>While legacy leaders own macro-family values (India Gate), chef-led culinary craft (Daawat), and sensory aroma (Kohinoor), <strong>Aeroplane Rice</strong> stands out by making taste playful, immediate, and non-negotiable in everyday household moments &mdash; bridging the domestic shift from unbranded <em>khulla</em> rice to trusted packaged preference.</p>`
    },
    {
      slug: 'marqueting-ventures-platform-and-studio-control',
      hasStaticPage: true,
      url: '/writing/marqueting-ventures-platform-and-studio-control/',
      layout: 'card',
      label: 'Product & Strategy · 5 Jun 2026',
      eyebrow: 'Product & Strategy · Marqueting Ventures',
      title: 'Marqueting Ventures: Creators × Brands Platform & Studio Control',
      summary: 'How we turned scattered agency decks and WhatsApp intake threads into a two-sided storefront backed by a real-time admin desk.',
      heroSub: '',
      archiveCategory: 'Product & Strategy',
      shortDate: '5 Jun',
      dateIso: '2026-06-05',
      dateDisplay: '5 June 2026',
      readTime: '7 min read',
      year: '2026',
      topics: ['strategy', 'product'],
      tags: ['Strategy', 'Product', 'Platform Ops'],
      image: 'assets/writing/case-mv.jpg',
      imageAlt: 'Product workspace',
      author: 'Ankur Dhatwalia',
      authorImg: 'assets/avatar/photo.jpg?v=3',
      shareXText: 'Marqueting Ventures Platform & Studio Control Case Study by @ankurdhatwaliaa',
      extraLinks: [],
      bodyHtml: `<p>When I joined Marqueting Ventures, partnerships, creator rosters, and campaign proof were scattered across slide decks, forms, and spreadsheets. We needed two surfaces that worked together: a clear external front door for brands and creators, and an internal command center to run operations without chaos.</p>
<blockquote>A good agency storefront earns trust in three seconds; a good internal admin desk makes sure the team never drops the ball behind the scenes.</blockquote>
<h2>01 &middot; The Public Storefront: Creators &times; Brands</h2>
<p>The public platform splits immediately around its two audiences &mdash; <strong>For Creators</strong> (<em>Creator Lounge</em>) and <strong>For Brands</strong> (<em>Campaign Strategy</em>) &mdash; backed by live ecosystem proof (<code>300+</code>, <code>1,000+</code>, <code>50+</code>, <code>142%</code>) and a curated <strong>Campaigns In Motion</strong> bento grid across Beauty, Fashion, Lifestyle, and Wellness.</p>
<ul>
<li><strong>Where it helps:</strong> Prospective brands inspect real campaign aesthetics and category credibility before booking a call, while creators get a structured onboarding path instead of cold-DMing.</li>
<li><strong>What it intentionally avoids:</strong> Exposing private client pricing or turning into an unvetted self-serve bidding marketplace.</li>
</ul>
<h2>02 &middot; Studio Control (Platform Core v6.4)</h2>
<p>Behind the storefront sits <strong>Studio Control</strong>, a role-gated <code>SUPER_ADMIN</code> workspace wired to real-time database pipelines (Live Activity Stream Node). It consolidates six core views: <em>Overview Dashboard</em>, <em>Manage Campaigns</em>, <em>Creator Lounge Desk</em>, <em>Journal Articles</em>, <em>Inbound Applications</em>, and <em>Platform Tools Engine</em>.</p>
<h2>03 &middot; Overall Impact</h2>
<p>Connecting the public storefront directly to a structured intake and vetting pipeline eliminated manual copy-pasting between forms and pitch decks &mdash; helping scale operations across <strong>100+ brand partnerships, 3,000+ creators, and 150+ campaigns</strong>.</p>
<p>See the individual project breakdowns on <a href="/projects/marqueting-ventures-platform/">Marqueting Ventures Platform</a> and <a href="/projects/studio-control-admin/">Studio Control</a>.</p>`
    },
    {
      slug: 'automating-creator-analytics-instagram-youtube',
      hasStaticPage: true,
      url: '/writing/automating-creator-analytics-instagram-youtube/',
      layout: 'card',
      label: 'Product & Strategy · 24 May 2026',
      eyebrow: 'Product & Strategy · Marqueting Ventures',
      title: 'Automating Creator Analytics: Instagram Matrix & YouTube Auditor',
      summary: 'How two lightweight Streamlit + API tools replaced hours of manual Reel and YouTube spreadsheet copy-pasting — cutting reporting effort by 85%.',
      heroSub: '',
      archiveCategory: 'Product & Strategy',
      shortDate: '24 May',
      dateIso: '2026-05-24',
      dateDisplay: '24 May 2026',
      readTime: '6 min read',
      year: '2026',
      topics: ['strategy', 'product'],
      tags: ['Strategy', 'Product', 'Automation'],
      image: 'assets/writing/case-analytics.jpg',
      imageAlt: 'Analytics code on screen',
      author: 'Ankur Dhatwalia',
      authorImg: 'assets/avatar/photo.jpg?v=3',
      shareXText: 'Automating Creator Analytics at Marqueting Ventures by @ankurdhatwaliaa',
      extraLinks: [],
      bodyHtml: `<p>At Marqueting Ventures, reporting across dozens of creators meant opening Instagram Reels and YouTube videos one by one, copying views, likes, and comments into Excel, and recalculating ER%, CPV, and CPE by hand. We built two focused Streamlit apps to automate both pre-campaign vetting and post-campaign reporting.</p>
<blockquote>The fastest way to get an internal tool adopted is to accept the team&rsquo;s existing Excel sheets instead of forcing them to reformat their workflow.</blockquote>
<h2>01 &middot; Instagram Campaign Metric Matrix</h2>
<p>Powered by Meta APIs, the Instagram app runs in two modes:</p>
<ul>
<li><strong>Campaign Tracker (Single URL Ingestion):</strong> Takes an uploaded <code>.xlsx</code> sheet of Reel links and lets operators toggle Reel IDs, handles, likes, comments, views, timestamps, View Engagement Rate (ER%), Like/Views ratio, and CPV/CPE (when a <code>Cost</code> column is present).</li>
<li><strong>Creator Auditor (Batch Handle Timeline Harvester):</strong> Takes a <code>Profile Link</code> sheet and pulls the <strong>10 most recent chronological videos per creator</strong> so strategists evaluate consistent averages instead of one viral spike.</li>
</ul>
<h2>02 &middot; YouTube Performance Metrics Auditor</h2>
<p>The companion YouTube app handles both short- and long-form video campaigns with two matching modes: <em>Track Specific Campaign Video Links</em> (pointing at any user-specified column header such as <code>Video Link</code>) and <em>Get Average Channel Metrics of YouTubers</em>.</p>
<h2>03 &middot; What Changed</h2>
<p>By letting operators upload their existing Excel sheets as-is, both tools saw immediate daily adoption &mdash; cutting manual reporting effort by <strong>85%</strong> across <strong>150+ campaigns and 3,000+ creators</strong>. Explore the live app links on <a href="/projects/instagram-metric-matrix/">Instagram Metric Matrix</a> and <a href="/projects/youtube-metrics-auditor/">YouTube Metrics Auditor</a>.</p>`
    },
    {
      slug: 'orbital-intelligence-browser-physics',
      hasStaticPage: true,
      url: '/writing/orbital-intelligence-browser-physics/',
      layout: 'wide',
      label: 'Aerospace & Product · 18 Nov 2026',
      eyebrow: 'Product & Aerospace · Live on Netlify',
      title: 'Orbital Intelligence: Running Real Python Physics in the Browser',
      summary: 'Zero-backend orbital mission design workbench executing NumPy and SciPy via Pyodide Web Workers — modelling ascent, J2 perturbation, ground coverage, and pass verdicts right in the browser.',
      heroSub: 'Launch it. Orbit it. Understand it. How a zero-server Pyodide Web Worker runs an unmodified NumPy/SciPy satellite mission engine with 87 pytest checks, offline caching, and explainable verdicts.',
      archiveCategory: 'Aerospace & Product',
      shortDate: '18 Nov',
      dateIso: '2026-11-18',
      dateDisplay: '18 November 2026',
      readTime: '6 min read',
      year: '2026',
      topics: ['product'],
      tags: ['Product', 'Aerospace', 'Pyodide'],
      image: 'assets/writing/case-orbital.jpg',
      imageAlt: "Satellite in low Earth orbit above Earth's blue horizon",
      author: 'Ankur Dhatwalia',
      authorImg: 'assets/avatar/photo.jpg?v=3',
      shareXText: 'Orbital Intelligence Case Study by @ankurdhatwaliaa',
      extraLinks: [
        { label: 'Open Netlify App ↗', href: 'https://satellite-orbital-intelligence.netlify.app/', external: true },
        { label: 'Project Overview', href: '/projects/orbital-intelligence/', external: false }
      ],
      bodyHtml: `<p>Most browser-based orbit visualizers either rewrite simplified two-body math in JavaScript or punt the real math to a paid Python server. <strong>Orbital Intelligence</strong> (<a href="https://satellite-orbital-intelligence.netlify.app/" target="_blank" rel="noopener">satellite-orbital-intelligence.netlify.app</a>) takes a third path: it runs the <strong>exact, unmodified Python (NumPy/SciPy) physics engine</strong> directly inside the visitor&rsquo;s browser via <strong>Pyodide</strong> in a Web Worker, deploying as a 1.7 MB static site on Netlify.</p>
<blockquote>Launch site &rarr; 3-DOF ascent &rarr; orbit insertion &rarr; propagation (two-body + J2) &rarr; ground track &rarr; passes &amp; coverage &rarr; explainable feasibility verdict.</blockquote>
<h2>01 &middot; Why This Architecture Is Better</h2>
<ul>
<li><strong>Single source of truth:</strong> <code>orbital_intelligence/</code> has zero UI code and runs strictly in km, km/s, s, rad, and kg. A thin JSON bridge (<code>oi_bridge/</code>) exposes <code>run_mission()</code>, <code>analyse()</code>, and <code>figure()</code> so native Python tests and the live browser UI execute the identical code path.</li>
<li><strong>Zero backend, works offline:</strong> Pyodide + NumPy + SciPy (~25 MB) download once from jsDelivr and are cached alongside the self-hosted <code>world_110m.json</code> map by <code>sw.js</code>. After the first visit, the entire mission simulator runs even with Wi-Fi turned off.</li>
<li><strong>Explainable by default:</strong> Every metric card and table column ships with an <strong>Explain</strong> panel showing what it means, the underlying formula, the exact Python function, and its physical limits, paired with a <strong>Beginner / Expert</strong> mode toggle.</li>
</ul>
<h2>02 &middot; Third-Eye Defect Fixes That Changed Real Numbers</h2>
<p>Instead of trusting stubbed UI tests, every figure and physics invariant was audited against real <code>plotly</code> / <code>Plotly.validate</code> and numerical baselines:</p>
<ul>
<li><strong>Chunked grid coverage (D2):</strong> Fine coverage grids previously dropped time samples silently. Chunking by grid cells lifted the demo region coverage at 0.5&deg; from <strong>37.6%</strong> to the true <strong>55.0%</strong>, matching an un-chunked brute-force reference.</li>
<li><strong>Dual launch azimuth branches (D3):</strong> A Sriharikota Sun-Synchronous Orbit previously routed north over India. Supporting both branches and auto-selecting the corridor-safe southern branch (<code>199.79&deg;</code> azimuth, <code>97.80&deg;</code> inclination) fixes the trajectory and flags dog-leg requirements.</li>
<li><strong>Parabolic peak pass elevation (D4):</strong> Discrete time steps clipped true <code>90&deg;</code> overhead passes to <code>78.5&deg;</code>. Fitting a parabola to range&sup2; between samples recovers <code>&gt; 89.5&deg;</code> at both 30 s and 120 s steps.</li>
</ul>
<h2>03 &middot; Measured Verification &amp; Honest Limits</h2>
<p>The test suite stands at <strong>87 passing pytest checks</strong> and <strong>4 passing Playwright E2E browser tests</strong> (demo end-to-end, Sriharikota SSO range check, invalid input handling, and offline Wi-Fi-off reload). Kepler vs DOP853 agrees within <code>&lt; 1e-4 km</code>, RK4 order measures ~4, energy/h drift stays near <code>1e-10</code>, and J2 node drift matches closed form within <code>2%</code>. Equally important, the README documents every deliberate approximation &mdash; two-body + J2 gravity, GMST Earth rotation, 3-DOF point-mass ascent, and illustrative range corridors &mdash; so nobody mistakes design-level mission planning for flight-certified telemetry.</p>`
    }
  ]
};

export default PORTFOLIO_DATA;
