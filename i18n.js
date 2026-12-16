/* EL GARAGE — strings and catalogue translations (Arabic + English US/UK) */

const I18N = {
  en: {
    dir: 'ltr',
    htmlLang: 'en',
    title: 'EL GARAGE · build your machine',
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
    failed: 'This model could not load. Try another one.',
    gauges: { hp: 'Power', tq: 'Torque', accel: '0–100 km/h', top: 'Top speed', weight: 'Weight', p2w: 'Power to weight' },
    units: { hp: 'hp', tq: 'Nm', accel: 's', top: 'km/h', weight: 'kg', p2w: 'hp/t' },
    cats: {
      paint: ['Paint', 'The colour of the body panels.'],
      finish: ['Finish', 'How the paint catches the light.'],
      glass: ['Glass', 'Window tint.'],
      wheels: ['Wheels', 'Wheel size changes the stance and the gearing.'],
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
      gauges: { p2w: 'Power to weight' },
      cats: { chassis: ['Chassis', 'Tyres, brakes, suspension, weight.'] },
      cat: {
        'CHASSIS.tires:street': ['Road tyres', 'Comfort, quiet running and a long life.'],
        'CHASSIS.tires:sport': ['Sport tyres', 'More grip, at the cost of a little comfort.'],
        'FIN:metallic': ['Metallic', 'Metal flake under the clear coat: sparkle in sunlight, extra depth.']
      }
    }
  },
  ar: {
    dir: 'rtl',
    htmlLang: 'ar',
    title: 'الجراج — صمّم عربيتك',
    tag: 'صمّم عربيتك',
    models: 'الموديلات',
    env: { studio: 'الاستوديو', workshop: 'الورشة', night: 'ليل' },
    turntable: 'الدوران', on: 'مشغّل', off: 'متوقف',
    snapshot: 'صورة',
    saved: 'تم حفظ الصورة',
    theme: 'المظهر', light: 'نهاري', dark: 'ليلي',
    lang: 'اللغة',
    loading: 'جارٍ تحميل الموديل',
    creditBy: 'الموديل من',
    failed: 'تعذّر تحميل هذا الموديل، جرّب موديلًا آخر.',
    gauges: { hp: 'القوة', tq: 'العزم', accel: 'التسارع ⁦0–100⁩', top: 'السرعة القصوى', weight: 'الوزن', p2w: 'القوة للطن' },
    units: { hp: 'حصان', tq: 'نيوتن', accel: 'ث', top: 'كم/س', weight: 'كجم', p2w: 'حصان/طن' },
    cats: {
      paint: ['الدهان', 'لون ألواح الجسم.'],
      finish: ['نوع اللمعة', 'طريقة انعكاس الضوء على الدهان.'],
      glass: ['الزجاج', 'درجة تظليل النوافذ.'],
      wheels: ['الجنوط', 'مقاس الجنط يغيّر القعدة ونسبة نقل الحركة.'],
      stance: ['القعدة', 'ارتفاع العربية عن الأرض. الأخفض يبدو أسرع، وهو أسرع فعلًا.'],
      engine: ['المحرك', 'السحب، فلتر الهواء، العادم، البرمجة.'],
      chassis: ['الشاسيه', 'الإطارات، الفرامل، التعليق، الوزن.'],
      aero: ['الأيرو', 'الجناح الخلفي: مجسم حقيقي وضغط حقيقي.']
    },
    hotspots: { paint: 'الدهان', wheels: 'الجنوط', glass: 'الزجاج', stance: 'القعدة', aero: 'الأيرو', engine: 'المحرك' },
    hint: 'اسحب للدوران حول العربية · استخدم عجلة الفأرة للتقريب · اختر قطعة لتعديلها',
    cat: {
      'ENGINE.headers:stock': ['منيفولد ستوك', 'حديد زهر من المصنع. رخيص وتقيل وبطيء في التصريف.'],
      'ENGINE.headers:sport': ['هيدرز رياضي', 'مواسير متساوية الطول بتسحب العادم أحسن من كل سلندر.'],
      'ENGINE.headers:race': ['هيدرز ريس', 'مواسير بأطوال محسوبة. قوة فوق قوية، ومحتاجة برمجة عشان تدور نضيف.'],
      'ENGINE.fuel:pump': ['بنزين ٩٥', 'بنزين عادي. رخيص ومتوفر وآمن.'],
      'ENGINE.fuel:e85': ['إيثانول E85', 'خلطة إيثانول: تبرّد الشحنة وتسمح بتوقيت أعلى.'],
      'ENGINE.fuel:meth': ['كيت ميثانول', 'حقن مية وميثانول. بينزّل حرارة السحب ويفتح برمجات قوية.'],
      'ENGINE.intercooler:stock': ['إنتركولر ستوك', 'كولر صغير من المصنع. بيسخن بعد كام سحبة.'],
      'ENGINE.intercooler:front': ['إنتركولر أمامي', 'كور كبير قدام: الهوا يفضل بارد والقدرة تفضل ثابتة.'],
      'ENGINE.intercooler:race': ['كور ريس', 'كور بار آند بليت ضخم. أعلى تبريد، وبيزيد وزن قدام.'],
      'ENGINE.cams:stock': ['كامات ستوك', 'توقيت مصنع هادي. لفة ناعمة واقتصاد كويس.'],
      'ENGINE.cams:sport': ['كامات رياضية', 'رفع وفتح أطول: القدرة تطلع فوق واللفة تبقى خشن.'],
      'ENGINE.cams:race': ['كامات ريس', 'بروفايل عدواني. صرخة فوق، وعزم ضعيف تحت.'],
      'AERO.skirts:stock': ['جناب ستوك', 'العتبة الأصلية. مفيش حاجة تتعلق في المطبات.'],
      'AERO.skirts:ext': ['جناب ممتدة', 'عتبة أطول بتقفل جنب العربية عشان الهوا يبطّل يعوم تحتها.'],
      'AERO.skirts:carbon': ['ريش كربون', 'ريش كربون ببروفايل جناح. شكل أحدّ وضغط حقيقي على الجناب.'],
      'AERO.kitFinish:carbon': ['كربون غامق', 'نسيج كربون: شكل السباق، وبيغطي خربشة الحجر.'],
      'AERO.kitFinish:body': ['لون الجسم', 'نفس الكيت مرشوش بلون العربية. شكله مصنع.'],
      'WHEEL_DESIGNS:split5': ['سبليت ٥ فورج', 'خمس أذرع مزدوجة فورج: خفيف وقوي وسهل التنضيف.'],
      'WHEEL_DESIGNS:turbine': ['تيربين', 'ريش منحنية بتسحب هوا على الفرامل. بتبان سريعة وهي واقفة.'],
      'WHEEL_DESIGNS:mesh': ['ميش ١٠', 'عشر أذرع رفيعة. ميش موتورسبورت كلاسيك، ناشف جدًا ومفتوح.'],
      'WHEEL_DESIGNS:classic': ['كلاسيك ٥', 'خمس أذرع عريضة. شكل مبيقدمش وسهل التصليح.'],
      'WHEEL_DESIGNS:aero': ['إيرو ديسك', 'وش شبه مقفول بينعّم الهوا على الجنط. تبريد أقل وسحب أقل.'],
      'STANCE.camber:zero': ['كامبر ٠°', 'عجل مستقيم. تآكل متساوي وأحسن تماسك في الخط المستقيم.'],
      'STANCE.camber:two': ['كامبر -٢°', 'ميل بسيط لجوه: تماسك أكتر في المنحنيات وتآكل شوية زيادة من الجوه.'],
      'STANCE.camber:four': ['كامبر -٤°', 'زوايا حلبة. تماسك رهيب في المنحنى وياكل الكاوتش على الطريق.'],
      'PAINTS:stock': ['الأصلي', 'الموديل زي ما اتصمم بالظبط، من غير أي دهان أو تظليل.'],
      'PAINTS:obsidian': ['أسود أوبسيديان', 'أسود لامع عميق يخفي خطوط الجسم حتى يسقط عليه الضوء.'],
      'PAINTS:graphite': ['رمادي جرافيت', 'رمادي داكن محايد يُبرز كل انحناءة وخط في الصاج.'],
      'PAINTS:nardo': ['رمادي ناردو', 'رمادي صناعي مطفي، المظهر الرياضي الحديث.'],
      'PAINTS:pearl': ['أبيض لؤلؤي', 'أبيض دافئ بلمعة لؤلؤية خفيفة تحت الشمس.'],
      'PAINTS:silver': ['فضي نيمبوس', 'فضي معدني لامع، مظهر نظيف وفخم.'],
      'PAINTS:sapphire': ['أزرق سفير', 'أزرق معدني عميق، داكن ليلًا ومتوهج ظهرًا.'],
      'PAINTS:racing': ['أزرق السباقات', 'أزرق صارخ يجعل الجنوط تبدو أكبر.'],
      'PAINTS:rosso': ['أحمر روسو كورسا', 'أحمر السباقات الكلاسيكي، لا يخرج من الموضة أبدًا.'],
      'PAINTS:copper': ['نحاسي الغروب', 'برونزي نحاسي يتحول من البرتقالي إلى البني مع تغيّر الضوء.'],
      'PAINTS:acid': ['أخضر ليموني', 'أخضر صارخ لمن لا يحب أن يذوب في الزحام.'],
      'PAINTS:forest': ['أخضر الغابة', 'أخضر بريطاني داكن بلمعة رطبة.'],
      'PAINTS:amethyst': ['بنفسجي أميثيست', 'بنفسجي معدني يتدرج من البنفسجي إلى الأسود تقريبًا.'],

      'FIN:gloss': ['لامع', 'لمعة المرآة: انعكاسات حادة وأعمق درجة لون.'],
      'FIN:metallic': ['معدني', 'حبيبات معدنية تحت الورنيش: بريق في الشمس وعمق إضافي.'],
      'FIN:satin': ['ساتان', 'بين اللامع والمطفي: لمعة ناعمة تخفي آثار الأصابع.'],
      'FIN:matte': ['مطفي', 'بلا انعكاسات، الشكل وحده هو البطل. يحتاج غسلًا يدويًا وبلا شمع.'],

      'GLASS.tint:clear': ['شفاف', 'زجاج صافٍ بأوضح رؤية.'],
      'GLASS.tint:t30': ['تظليل ٣٠٪', 'تظليل خفيف يقلل حرارة الصيف قليلًا.'],
      'GLASS.tint:t15': ['تظليل ١٥٪', 'تظليل متوسط بخصوصية أكبر.'],
      'GLASS.tint:t5': ['تظليل ٥٪ ليموزين', 'تظليل داكن جدًا بخصوصية كاملة.'],

      'WHEEL_SIZES:18': ['١٨ بوصة', 'جدار إطار أعلى: راحة أكثر ودخول منعطف أهدأ.'],
      'WHEEL_SIZES:19': ['١٩ بوصة', 'التوازن الأفضل بين الراحة والاستجابة.'],
      'WHEEL_SIZES:20': ['٢٠ بوصة', 'استجابة أحدّ، جدار إطار أقل، وركوب أنشف.'],
      'WHEEL_SIZES:21': ['٢١ بوصة', 'مقاس عارضات السيارات: حضور ضخم وإطار رفيع.'],
      'WHEEL_SIZES:22': ['٢٢ بوصة', 'أقصى دراما. ثقيل وسهل الجرح، وأفضل على الطرق الممهدة.'],

      'STANCE.ride:stock': ['ارتفاع المصنع', 'كما نزلت من المصنع تمامًا.'],
      'STANCE.ride:sport': ['رياضي −٢٥ مم', 'أخفض قليلًا: مظهر أفضل دون معاناة المطبات.'],
      'STANCE.ride:track': ['حلبة −٤٥ مم', 'أخفض قعدة للحلبة ومركز ثقل أقل.'],
      'STANCE.ride:rally': ['رالي +٢٠ مم', 'أعلى من المصنع للطرق الوعرة والمطبات.'],

      'ENGINE.induction:na': ['سحب طبيعي', 'بلا تيربو: استجابة أنظف وصوت أنقى.'],
      'ENGINE.induction:turbo': ['تيربو واحد', 'قوة كبيرة من محرك صغير، مع تأخير بسيط في الاستجابة.'],
      'ENGINE.induction:super': ['سوبر تشارجر', 'قوة فورية بلا تأخير، واستهلاك وقود أعلى.'],
      'ENGINE.induction:twinturbo': ['تيربو مزدوج', 'أقصى قوة، وأعلى حرارة تحت الكبوت.'],

      'ENGINE.intake:stock': ['فلتر المصنع', 'أهدأ صوتًا وأقل تكلفة.'],
      'ENGINE.intake:cold': ['فلتر هواء بارد', 'هواء أبرد يعني احتراقًا أفضل.'],
      'ENGINE.intake:race': ['فلتر سباق', 'أقصى تدفق للهواء وصوت أعلى.'],
      'ENGINE.intake:itb': ['بوابات لكل أسطوانة', 'استجابة فورية وصوت شرس.'],

      'ENGINE.exhaust:stock': ['عادم المصنع', 'هادئ ومطابق للمواصفات.'],
      'ENGINE.exhaust:catback': ['كات باك', 'صوت أعمق دون المساس بالمحرك.'],
      'ENGINE.exhaust:turboback': ['عادم كامل من التيربو', 'من التيربو لآخر العربية: مقاومة أقل واستجابة أعلى وصوت أقوى.'],
      'ENGINE.exhaust:straight': ['عادم مفتوح', 'أعلى قوة وأعلى صوت، وغير مناسب للاستخدام اليومي.'],

      'ENGINE.tune:stock': ['برمجة المصنع', 'كما نزلت: أهدأ وأطول عمرًا.'],
      'ENGINE.tune:stage1': ['مرحلة ١', 'برمجة بسيطة على قطع المصنع.'],
      'ENGINE.tune:stage2': ['مرحلة ٢', 'برمجة مع فلتر وعادم، وقوة ملحوظة.'],
      'ENGINE.tune:stage3': ['مرحلة ٣', 'برمجة عدوانية: أعلى قوة وأقل اعتمادية.'],

      'CHASSIS.tires:street': ['إطارات شوارع', 'راحة وهدوء وعمر أطول.'],
      'CHASSIS.tires:sport': ['إطارات رياضية', 'تماسك أعلى مقابل راحة أقل.'],
      'CHASSIS.tires:semi': ['إطارات نصف سباق', 'تماسك قريب من الحلبة مع استخدام محدود.'],
      'CHASSIS.tires:slick': ['إطارات سباق ملساء', 'بلا نقشة إطلاقًا: أقصى تماسك في الجاف ولا شيء في المطر.'],

      'CHASSIS.weight:stock': ['وزن المصنع', 'كل التجهيزات موجودة.'],
      'CHASSIS.weight:light': ['تخفيف خفيف', 'إزالة المقاعد الخلفية والعزل: وزن أقل.'],
      'CHASSIS.weight:race': ['تجهيز سباق', 'إزالة كل ما لا يلزم: أخف وزن ممكن.'],
      'CHASSIS.weight:carbon': ['جسم كربون', 'ألواح كربون بدل الصاج: خفة كبيرة.'],

      'CHASSIS.brakes:stock': ['فرامل المصنع', 'مناسبة للاستخدام اليومي.'],
      'CHASSIS.brakes:sport': ['فرامل رياضية', 'أقراص أكبر وأداء أعلى عند السخونة.'],
      'CHASSIS.brakes:carbon': ['فرامل كربون سيراميك', 'أقوى وأخف وأكثر تحملًا للحرارة.'],

      'CHASSIS.suspension:stock': ['تعليق المصنع', 'أعلى راحة وأقل تحكم.'],
      'CHASSIS.suspension:coil': ['كويل أوفر', 'ارتفاع وصلابة قابلان للتعديل.'],
      'CHASSIS.suspension:race': ['مساعدين سباق', 'أقصى تحكم مقابل راحة أقل.'],

      'AERO.spoiler:none': ['بلا جناح', 'مؤخرة أنظف: أقل مقاومة هواء وأقل ثبات على السرعات العالية.'],
      'AERO.spoiler:lip': ['جناح شفة', 'حرف صغير على حافة الصندوق يرتب الهواء الخارج من السقف.'],
      'AERO.spoiler:ducktail': ['دكتيل', 'حرف مرتفع: ضغط حقيقي دون جناح يحجب الرؤية.'],
      'AERO.spoiler:gt': ['جناح GT', 'جناح كبير قابل للتعديل: تماسك خلفي قوي في المنعطفات السريعة، ومقاومة هواء أعلى.'],
      'KIT_FINISH:carbon': ['كربون غامق', 'نسيج كربون. الشكل الريسّي، ويخفي خروم الحصى.'],
      'KIT_FINISH:body': ['لون الجسم', 'نفس الكيت مدهون بلون العربية، يبان زي الفابريقة.']
    }
  }
};

const LANG_LABELS = { ar: 'العربية', en: 'English (US)', 'en-GB': 'English (UK)' };
