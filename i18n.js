/* APEX STUDIO — strings and catalogue translations (Egyptian Arabic + English US/UK) */

const I18N = {
  en: {
    dir: 'ltr',
    htmlLang: 'en',
    title: 'APEX STUDIO 3D — build your machine',
    tag: 'Build your machine',
    models: 'Models',
    env: { studio: 'Studio', workshop: 'Workshop', night: 'Night' },
    turntable: 'Turntable', on: 'On', off: 'Off',
    snapshot: 'Snapshot',
    saved: 'Image saved',
    theme: 'Theme', light: 'Light', dark: 'Dark',
    lang: 'Language',
    loading: 'Loading model',
    creditBy: 'model by',
    failed: 'That model could not load. Try another one.',
    gauges: { hp: 'Horsepower', tq: 'Torque', accel: '0-100 km/h', top: 'Top speed', weight: 'Weight', p2w: 'Power to weight' },
    units: { hp: 'hp', tq: 'Nm', accel: 's', top: 'km/h', weight: 'kg', p2w: 'hp/t' },
    cats: {
      paint: ['Paint', 'Colour of the body panels.'],
      finish: ['Finish', 'How the paint reflects light.'],
      glass: ['Glass', 'Window tint.'],
      wheels: ['Wheels', 'Wheel size changes stance and gearing.'],
      stance: ['Stance', 'Ride height. Lower looks faster, and it is.'],
      engine: ['Engine', 'Induction, intake, exhaust, map.'],
      chassis: ['Chassis', 'Tyres, brakes, suspension, weight.'],
      aero: ['Aero', 'Rear wing. Real geometry, real downforce.']
    },
    hotspots: { paint: 'Paint', wheels: 'Wheels', glass: 'Glass', stance: 'Stance', aero: 'Aero', engine: 'Engine' },
    hint: 'Drag to look around · scroll to zoom · pick a part to change it',
    cat: {}
  },
  'en-GB': {
    overrides: {
      title: 'APEX STUDIO 3D — build your machine',
      cats: { chassis: ['Chassis', 'Tyres, brakes, suspension, weight.'] },
      cat: { 'tires:slick': ['Race slicks', 'No tread at all. Maximum grip in the dry, nothing in the wet.'] }
    }
  },
  ar: {
    dir: 'rtl',
    htmlLang: 'ar',
    title: 'أبيكس ستوديو 3D — اعمل عربيتك',
    tag: 'اعمل عربيتك',
    models: 'الموديلات',
    env: { studio: 'استوديو', workshop: 'الورشة', night: 'بالليل' },
    turntable: 'الدوران', on: 'شغال', off: 'واقف',
    snapshot: 'صورة',
    saved: 'الصورة اتحفظت',
    theme: 'الشكل', light: 'نهار', dark: 'ليل',
    lang: 'اللغة',
    loading: 'بيحمّل الموديل',
    creditBy: 'الموديل من',
    failed: 'الموديل ده مش راضي يفتح، جرّب واحد تاني.',
    gauges: { hp: 'القوة', tq: 'العزم', accel: '٠-١٠٠', top: 'أقصى سرعة', weight: 'الوزن', p2w: 'قوة/وزن' },
    units: { hp: 'حصان', tq: 'نيوتن', accel: 'ث', top: 'كم/س', weight: 'كجم', p2w: 'حصان/طن' },
    cats: {
      paint: ['الدهان', 'لون جسم العربية.'],
      finish: ['نوع اللمعة', 'الدهان بيعكس النور إزاي.'],
      glass: ['الزجاج', 'تظليل الإزاز.'],
      wheels: ['الجنوط', 'مقاس الجنط بيغيّر القعدة والسحب.'],
      stance: ['القعدة', 'ارتفاع العربية. الأوطى بيبان أسرع، وهو فعلًا أسرع.'],
      engine: ['الموتور', 'السحب، الفلتر، العادم، البرمجة.'],
      chassis: ['الشاسيه', 'الكاوتش، الفرامل، التعليق، الوزن.'],
      aero: ['الأيرو', 'الجناح الخلفي. مجسم حقيقي وضغط حقيقي.']
    },
    hotspots: { paint: 'الدهان', wheels: 'الجنوط', glass: 'الزجاج', stance: 'القعدة', aero: 'الأيرو', engine: 'الموتور' },
    hint: 'اسحب عشان تلف حوالين العربية · عجلة الماوس للتقريب · اختار قطعة وعدّلها',
    cat: {
      'PAINTS:obsidian': ['أسود أوبسيديان', 'أسود لامع غامق بيخبي خطوط العربية لحد ما النور ييجي عليه.'],
      'PAINTS:graphite': ['رمادي جرافيت', 'رمادي غامق هادي بيبيّن كل منحنى وتكسيرة في الصاج.'],
      'PAINTS:nardo': ['رمادي ناردو', 'رمادي مطفي صناعي، شكل المواتير الرياضية الجديد.'],
      'PAINTS:pearl': ['أبيض لؤلؤي', 'أبيض دافي بلمعة لؤلؤية خفيفة في الشمس.'],
      'PAINTS:silver': ['فضي نيمبوس', 'فضي معدني فاتح، شكله نضيف وغالي.'],
      'PAINTS:sapphire': ['أزرق سفير', 'أزرق معدني غامق، بيغمق بالليل وبيولّع في النهار.'],
      'PAINTS:racing': ['أزرق ريسينج', 'أزرق تراك صارخ بيخلي الجنوط تبان أكبر.'],
      'PAINTS:rosso': ['أحمر روسو كورسا', 'أحمر السباقات الكلاسيكي. عمره ما يطلع من الموضة.'],
      'PAINTS:copper': ['نحاسي غروب', 'نحاسي برونزي بيتحول من برتقالي لبنّي مع النور.'],
      'PAINTS:acid': ['أخضر ليموني', 'أخضر صارخ للناس اللي مش بتحب تختفي في الزحمة.'],
      'PAINTS:forest': ['أخضر غابة', 'أخضر بريطاني غامق بلمعة مبلولة.'],
      'PAINTS:amethyst': ['أرجواني أميثيست', 'أرجواني معدني بيتحول من بنفسجي لأسود تقريبًا.'],

      'FIN:gloss': ['لامع', 'لمعة مراية. انعكاس حاد ولون أغمق.'],
      'FIN:metallic': ['معدني', 'حبيبات معدنية تحت الورنيش: لمعة في الشمس وعمق زيادة.'],
      'FIN:satin': ['ساتان', 'بين اللامع والمطفي. لمعة هادية ومش بيبان فيها بصمات.'],
      'FIN:matte': ['مطفي', 'من غير انعكاس، الشكل نفسه هو البطل. بيتغسل بإيد وممنوع الشمع.'],

      'GLASS.tint:clear': ['صافي', 'إزاز شفاف، أوضح رؤية.'],
      'GLASS.tint:t30': ['تظليل ٣٠٪', 'تظليل خفيف، حر الصيف بيقل شوية.'],
      'GLASS.tint:t15': ['تظليل ١٥٪', 'تظليل متوسط، خصوصية أكتر.'],
      'GLASS.tint:t5': ['تظليل ٥٪ ليمو', 'تظليل غامق جدًا، خصوصية كاملة.'],

      'WHEEL_SIZES:18': ['١٨ بوصة', 'كاوتش أرفع: راحة أكتر ودخول لفة أهدى.'],
      'WHEEL_SIZES:19': ['١٩ بوصة', 'التوازن الأحسن بين الراحة والاستجابة.'],
      'WHEEL_SIZES:20': ['٢٠ بوصة', 'استجابة أسرع، كاوتش أقل، ركوب أنشف.'],
      'WHEEL_SIZES:21': ['٢١ بوصة', 'مقاس شو كار. حضور ضخم وكاوتش رفيع.'],
      'WHEEL_SIZES:22': ['٢٢ بوصة', 'أقصى دراما. تقيل وبيجرح بسهولة، أحسن على طرق ناعمة.'],

      'STANCE.ride:stock': ['ارتفاع المصنع', 'زي ما نزلت من المصنع بالظبط.'],
      'STANCE.ride:sport': ['رياضي ٢٥ مم', 'أوطى شوية، شكل أحلى من غير ما تتعب في المطبات.'],
      'STANCE.ride:track': ['تراك ٤٥ مم', 'أوطى قعدة للتراك، مركز ثقل أقل.'],
      'STANCE.ride:rally': ['رالي ٢٠ مم', 'أعلى من المصنع، للطرق الوحشة والمطبات.'],

      'ENGINE.intake:stock': ['فلتر المصنع', 'أقل صوت وأقل تكلفة.'],
      'ENGINE.intake:cold': ['فلتر هواء بارد', 'هوا بارد أكتر يعني احتراق أحسن.'],
      'ENGINE.intake:race': ['فلتر سباق', 'أقصى سحب هوا، صوت أعلى.'],
      'ENGINE.intake:itb': ['بابات لكل سلندر', 'استجابة فورية وصوت وحشي.'],

      'CHASSIS.tires:street': ['كاوتش شوارع', 'راحة وهدوء وعمر أطول.'],
      'CHASSIS.tires:sport': ['كاوتش رياضي', 'تماسك أعلى على حساب الراحة.'],
      'CHASSIS.tires:semi': ['سيمي سليك', 'تماسك قريب من السباق مع استخدام محدود.'],
      'CHASSIS.tires:slick': ['سليك سباق', 'من غير نقشة خالص. أقصى تماسك في الناشف وصفر في المطر.'],

      'AERO.spoiler:none': ['بدون سبويلر', 'أنضف مؤخرة، أقل مقاومة هوا وأقل ثبات على السرعة.'],
      'AERO.spoiler:lip': ['سبويلر شفايف', 'حرف صغير على الشنطة بيلم الهوا الخارج من السقف.'],
      'AERO.spoiler:ducktail': ['دكتيل', 'حرف مرفوع: ضغط حقيقي من غير جناح في المراية.'],
      'AERO.spoiler:gt': ['جناح GT', 'جناح كبير قابل للتعديل. تماسك خلفي قوي في اللفات السريعة ومقاومة هوا أعلى.']
    }
  }
};

const LANG_LABELS = { ar: 'العربية', en: 'English (US)', 'en-GB': 'English (UK)' };
