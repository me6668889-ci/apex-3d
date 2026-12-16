/* ============================================================
   APEX STUDIO — mechanics catalog (mech.js)
   Every part carries a price, a weight and a measured effect.
   effect keys: hpPct hpFlat tqPct tqFlat wt grip drag df accelF brake stab cool nos elec
   The couplings live in computeNums() in index.html: boost needs
   forged internals and cooling, a race map needs forged parts,
   nitrous without forged pistons only lands at 55%.
   ============================================================ */

const MECH = {
  internals: { title:['Inside the engine','المحرك من جوه'], opts:[
    { id:'stock',   n:'Stock internals',  a:'محرك ستوك',        price:0,    wt:0,   d:'Factory pistons, rods and head. Reliable, and the ceiling on everything you add later.', ad:'البساتم والذراعات زي ما نزلت من المصنع. موثوق، وهو السقف اللي أي تعديل بعده بيقف عنده.' },
    { id:'forged',  n:'Forged pistons',   a:'بساتم فورج',       price:6500, wt:-4,  hpPct:4, d:'Forged pistons and rods take real boost without letting go. Unlocks the full gain from turbo and nitrous.', ad:'بساتم وذراعات فورج بتستحمل البوست من غير ما تفتح. بتفتح كل مكسب التيربو والنيتروز.' },
    { id:'injectors',n:'Big injectors',   a:'بخاخات كبيرة',     price:1800, wt:0,   hpPct:2, d:'Bigger injectors and a stronger pump so the fuel keeps up with the air.', ad:'بخاخات أكبر وطرمبة أقوى عشان البنزين يلحق الهوا.' },
    { id:'head',    n:'Ported head',      a:'هيد بورتد',        price:5200, wt:-3,  hpPct:6, tqPct:2, d:'Ported and polished ports with bigger valves. The engine breathes properly.', ad:'تنعيم وتوسيع الممرات مع صبابات أكبر. المحرك بيتنفس صح.' },
    { id:'stroker', n:'Stroker kit',      a:'كيت ستروكر',       price:9000, wt:2,   hpPct:3, tqPct:9, d:'Longer stroke: more torque everywhere, lower redline.', ad:'شوط أطول: عزم أكتر في كل النطاق، لكن لفات أقل.' },
    { id:'cams', n:'Performance cams', a:'كامات رياضية', price:3800, wt:-2, hpPct:5, tqPct:1, d:'Longer duration and more lift: the engine keeps pulling where the stock cams give up.', ad:'فتح أطول ورفع أكبر: المحرك يفضل يسحب في اللفات اللي الكامات الستوك بتقف عندها.' },
    { id:'springs', n:'Uprated valve springs', a:'سوست صبابات', price:900, wt:-1, hpPct:2, d:'Stiffer springs and titanium retainers so the valves stop floating at high revs.', ad:'سوست أشد وريتينرز تيتانيوم عشان الصبابات ما تعومش في اللفات العالية.' },
    { id:'bearings', n:'Race bearings + balance', a:'سبايكات ريس وتوازين', price:2200, wt:-2, hpPct:2, tqPct:1, d:'Blueprinted clearances and a balanced crank: less friction, and it takes the revs.', ad:'خلوصات مظبوطة وكرنك متوازن: احتكاك أقل، ويستحمل اللفات.' },
    { id:'tb', n:'Big throttle body', a:'بوابة كبيرة', price:1600, wt:0, hpPct:3, tqPct:1, d:'A wider throttle body on a ported intake: sharper response and a few more hp up top.', ad:'بوابة أوسع على مدخل هوا مخروج: استجابة أسرع وكام حصان فوق.' },
  ]},
  nos: { title:['Nitrous','النيتروز'], opts:[
    { id:'none',   n:'No nitrous',       a:'بدون نيتروز',      price:0,    wt:0,   d:'Nothing to refill, nothing to break.', ad:'مفيش حاجة تتعبّى ومفيش حاجة تبوظ.' },
    { id:'dry50',  n:'Dry shot +50 hp',  a:'نيتروز جاف +50',   price:1800, wt:6,   hpFlat:50,  tqFlat:60,  nos:50,  d:'Small dry shot. Cheap power for a few seconds at a time.', ad:'شوت جاف صغير. قدرة رخيصة لثواني بس.' },
    { id:'wet100', n:'Wet shot +100 hp', a:'نيتروز مبلل +100', price:3200, wt:9,   hpFlat:100, tqFlat:130, nos:100, d:'Wet kit adds fuel with the gas: a safe 100 hp on demand.', ad:'كيت مبلل بيضيف بنزين مع الغاز: ١٠٠ حصان عند الطلب بأمان.' },
    { id:'direct', n:'Direct port +200', a:'نيتروز مباشر +200',price:6500, wt:14,  hpFlat:200, tqFlat:240, nos:200, d:'One nozzle per cylinder. Race-only, and it needs forged internals.', ad:'بخاخ لكل سلندر. للحلبة بس، ومحتاج بساتم فورج.' },
    { id:'heater', n:'Bottle heater', a:'سخان زجاجة', price:450, wt:2, hpFlat:12, d:'Keeps the bottle at pressure so the first hit is as strong as the last.', ad:'بيحافظ على ضغط الزجاجة عشان أول شوت يبقى قوي زي آخر واحد.' },
    { id:'purge', n:'Purge kit', a:'كيت بيرج', price:350, wt:1, hpFlat:6, d:'Clears the line before each hit: no hesitation, no soft first second.', ad:'بيفضي الخط قبل كل شوت: مفيش تردد ولا أول ثانية ضعيفة.' },
  ]},
  cool: { title:['Cooling','التبريد'], opts:[
    { id:'stock',  n:'Stock cooling',    a:'تبريد ستوك',       price:0,    wt:0,   d:'Factory radiator and fan. Fine until you add boost.', ad:'رادياتير ومروحة المصنع. تمام لحد ما تضيف بوست.' },
    { id:'rad',    n:'Sport radiator',   a:'رادياتير رياضي',   price:900,  wt:3,   hpFlat:4, cool:1, d:'Bigger aluminium core: coolant stays down a lap longer.', ad:'قلب ألومنيوم أكبر: المية تفضل باردة لفة أطول.' },
    { id:'fan',    n:'Electric fan kit', a:'مروحة كهربائية',   price:400,  wt:1,   cool:1, d:'Pulls more air through the core at low speed and in traffic.', ad:'بشفط هوا أكتر على السرعات الواطية وفي الزحمة.' },
    { id:'oil',    n:'Oil cooler',       a:'كولر زيت',         price:1400, wt:5,   hpFlat:3, cool:1, d:'Oil temperature is what actually kills a boosted engine. This keeps it down.', ad:'حرارة الزيت هي اللي بتقتل المحرك المتيربو. ده بينزلها.' },
    { id:'full',   n:'Full cooling pack',a:'باكدج تبريد كامل', price:2600, wt:7,   hpFlat:9, cool:2, d:'Radiator, fan, oil cooler and ducting. Sustained power, not one pull.', ad:'رادياتير ومروحة وكولر زيت ومسارات هوا. قدرة مستمرة مش سحبة واحدة.' },
    { id:'ic', n:'Front-mount intercooler', a:'انتركولر أمامي', price:3200, wt:9, hpFlat:12, cool:1, d:'A big bar-and-plate core in clean air: intake temps drop and the boost stops fading.', ad:'كور كبير في هوا نضيف: حرارة الهوا تنزل والبوست ما يضعفش.' },
    { id:'thermo', n:'Low-temp thermostat', a:'ثرموستات حرارة واطية', price:300, wt:0, cool:1, d:'Opens earlier, with a water-wetter mix: the whole system runs cooler for very little.', ad:'بيفتح بدري مع مية واترويتر: الدورة كلها تبرد بأقل تكلفة.' },
    { id:'meth', n:'Water/meth injection', a:'حقن مية وميثانول', price:1900, wt:4, hpFlat:8, cool:1, d:'A pump sprays a water-methanol mix into the intake: charge temps drop and the map can stay aggressive.', ad:'طرمبة بترش مية وميثانول في المدخل: حرارة الهوا تنزل والخريطة تفضل قوية.' },
  ]},
  trans: { title:['Gearbox','الفتيس'], opts:[
    { id:'stock',  n:'Stock gearbox',    a:'فتيس ستوك',        price:0,    wt:0,   accelF:1,    d:'Whatever the car came with. Smooth and cheap to live with.', ad:'زي ما نزل من المصنع. ناعم ورخيص في الصيانة.' },
    { id:'dct',    n:'Dual-clutch (DCT)',a:'فتيس DCT',         price:7000, wt:14,  accelF:0.94, d:'Two clutches, shifts in milliseconds: every gear change costs you almost nothing.', ad:'كلتشين وتبديل في أجزاء من الثانية: كل نقلة بتكلفك حاجة بسيطة.' },
    { id:'seq',    n:'Sequential',       a:'فتيس سيكوينشال',   price:9500, wt:-6,  accelF:0.90, d:'Dog-box sequential with a flat-shift. Brutal, loud, and the fastest way through the gears.', ad:'سيكوينشال بدون سنكرو مع فلاشيفت. عنيف وصوته عالي وأسرع طريقة تعدي الغيارات.' },
    { id:'clutch', n:'Sport clutch',     a:'كلاتش رياضي',      price:2600, wt:-3,  accelF:0.97, d:'Stronger clutch that bites harder: less slip off the line.', ad:'كلاتش أقوى بيعض أسرع: انزلاق أقل في الانطلاقة.' },
    { id:'fly',    n:'Light flywheel',   a:'فلاي ويل خفيف',    price:1600, wt:-7,  accelF:0.98, d:'The engine revs and drops instantly. Sharper response, easier to stall.', ad:'المحرك يطلع وينزل في اللفات فورًا. استجابة أحد، وأسهل إنه يطفي.' },
    { id:'shortshift', n:'Short shifter', a:'عصاية قصيرة', price:700, wt:-1, accelF:0.99, d:'Shorter throw between gears: every shift costs a fraction of a second less.', ad:'مشوار أقصر بين الغيارات: كل نقلة بتاخد جزء من الثانية أقل.' },
    { id:'gearset', n:'Close-ratio gearset', a:'طقم غيارات قريب', price:3400, wt:-3, accelF:0.96, d:'Tighter ratios keep the engine in its power band: quicker through the gears, lower top end.', ad:'نسب قريبة بتخلي المحرك في نطاق قوته: أسرع في الغيارات وسرعة قصوى أقل.' },
    { id:'lsd', n:'Plate LSD', a:'ديفرنشال LSD', price:2400, wt:6, grip:4, accelF:0.97, d:'A clutch-type limited slip: both wheels pull out of a corner instead of one spinning.', ad:'ديفرنشال لامحدود من نوع الكلتش: العجلتين بيسحبوا من المنحنى بدل واحدة بتلف.' },
  ]},
  susp: { title:['Suspension','التعليق'], opts:[
    { id:'stock',  n:'Stock suspension', a:'تعليق ستوك',       price:0,    wt:0,   d:'Comfort springs and dampers. Soaks up everything.', ad:'سوست ومساعدين للمريحة. بيبلع كل حاجة.' },
    { id:'coil',   n:'Coilovers',        a:'كويل أوفر',        price:1800, wt:-4,  grip:5,  stab:2, d:'Adjustable height and damping: flatter cornering, still usable daily.', ad:'ارتفاع وتربية قابلة للتظبيط: ميل أقل في المنحنيات ولسه تنفع كل يوم.' },
    { id:'air',    n:'Air suspension',   a:'سبنشن هوائي',      price:4200, wt:6,   grip:-2, stab:1, d:'Lifts and drops at a button. Great for speed bumps and photos, softer on track.', ad:'بيطلع وينزل بزرار. ممتاز للمطبات والصور، أطرى على الحلبة.' },
    { id:'race',   n:'Race dampers',     a:'مساعدين حلبة',     price:4800, wt:-6,  grip:9,  stab:6, d:'Two-way adjustable race units. Track sharp, road harsh.', ad:'مساعدين حلبة بتظبيط اتجاهين. حاد على الحلبة وناشف على الطريق.' },
    { id:'diff',   n:'Limited-slip diff',a:'دفتر لوك',         price:3400, wt:4,   grip:6,  stab:3, d:'Locks the rear axle so both wheels pull: the car rotates instead of spinning one tyre.', ad:'بيقفل المحور الخلفي فالعجلتين بيشدوا: العربية بتلف بدل ما عجلة تلف في الهوا.' },
    { id:'sway',   n:'Anti-roll bars',   a:'ستب بار',          price:900,  wt:2,   grip:4,  stab:4, d:'Thicker bars tie the two sides together: much less body roll.', ad:'قضبان أتخن بتربط الناحيتين: ميل جسم أقل بكتير.' },
    { id:'arms', n:'Adjustable arms', a:'ذراعات قابلة للتظبيط', price:1900, wt:-2, grip:3, stab:1, d:'Camber and caster on the table: proper geometry, and the tyre wears flat.', ad:'كامبر وكاستر قابلين للتظبيط: هندسة صح والكاوتش يتاكل مسطح.' },
    { id:'bush', n:'Poly bushes', a:'بشات بولي', price:600, wt:-1, grip:2, stab:1, d:'Stiffer bushes take the slack out of the suspension: the car answers now, not later.', ad:'بشات أشد بتشيل اللعب من التعليق: العربية تستجيب على طول مش بعد شوية.' },
    { id:'springs', n:'Spring kit', a:'طقم سوست', price:1100, wt:-3, grip:3, stab:2, d:'Shorter, stiffer springs: less roll, and the car sits at the height you want.', ad:'سوست أقصر وأشد: ميل أقل، والعربية تقعد على الارتفاع اللي انت عايزه.' },
  ]},
  brakes: { title:['Brakes','الفرامل'], opts:[
    { id:'stock',  n:'Stock brakes',     a:'فرامل ستوك',       price:0,    wt:0,   d:'Steel discs and soft pads. Fine once, then they fade.', ad:'أقراص حديد وتيل ناعم. تمام مرة واحدة وبعدها بيسخن.' },
    { id:'bbk',    n:'Big brake kit',    a:'بيج بريك كيت',     price:3200, wt:-2,  brake:10, grip:2, d:'Six-piston calipers and bigger discs: shorter stops, no fade.', ad:'كالبرات ٦ مكابس وأقراص أكبر: مسافة وقوف أقصر ومن غير سخونة.' },
    { id:'ceramic',n:'Carbon ceramic',   a:'فرامل سيراميك',    price:7500, wt:-9,  brake:16, grip:2, d:'Carbon-ceramic discs: massive stopping power and nine kilos saved.', ad:'أقراص سيراميك كربون: قوة وقوف جبارة و٩ كيلو أقل.' },
    { id:'lines',  n:'Braided lines',    a:'خطوط فرامل',       price:500,  wt:0,   brake:5, d:'Braided hoses stop the pedal going soft when the fluid gets hot.', ad:'خراطيم مجدولة بتمنع الدواسة إنها تطرى لما السايل يسخن.' },
    { id:'fluid',  n:'High-temp fluid',  a:'سايل عالي الحرارة', price:220,  wt:0,   brake:3, d:'Race fluid with a much higher boiling point. Cheap insurance.', ad:'سايل حلبة بنقطة غليان أعلى بكتير. تأمين رخيص.' },
    { id:'ducts', n:'Brake cooling ducts', a:'مسارات تبريد فرامل', price:500, wt:1, brake:6, d:'Ducts from the bumper to the discs: they stay cool lap after lap.', ad:'مسارات من الأكصدام للهوبات: تفضل باردة لفة ورا لفة.' },
    { id:'mc', n:'Master cylinder brace', a:'شاسيه ماستر الفرامل', price:400, wt:1, brake:4, d:'Stops the master cylinder flexing: a hard pedal you can actually read.', ad:'بيمنع ماستر الفرامل إنه يلعب: دواسة حجرة تحس بيها.' },
    { id:'rear', n:'Rear big brake kit', a:'فرامل خلفية كبيرة', price:2400, wt:2, brake:8, d:'Bigger rear discs and a matching pad: the rear finally does its share.', ad:'هوبات خلفية أكبر وتيل يليق بيها: الخلف بقى بيساهم زي المفروض.' },
    { id:'pads', n:'Race pads + discs', a:'تيل وأقراص ريس', price:700, wt:-2, brake:7, d:'High-friction pads and slotted discs that keep biting when they are hot.', ad:'تيل احتكاك عالي وأقراص مشرّشة بتفضل ماسكة وهي سخنة.' },
  ]},
  body: { title:['Carbon & body','كربون وبودي'], opts:[
    { id:'stock',  n:'Stock panels',     a:'بودي ستوك',        price:0,    wt:0,   d:'Steel and aluminium as it left the factory.', ad:'صاج وألومنيوم زي ما خرج من المصنع.' },
    { id:'hood',   n:'Carbon hood',      a:'كابوت كربون',      price:2200, wt:-9,  stab:1, d:'Carbon bonnet: nine kilos off the nose, which is where you feel it most.', ad:'كابوت كربون: ٩ كيلو أقل من قدام، وده المكان اللي بتحسه.' },
    { id:'doors',  n:'Carbon doors',     a:'أبواب كربون',      price:3800, wt:-16, d:'Carbon door skins with the standard hinges and trim.', ad:'جلد أبواب كربون بالمفصلات والفرش الأصلي.' },
    { id:'roof',   n:'Carbon roof',      a:'سقف كربون',        price:2400, wt:-8,  stab:2, d:'Carbon roof drops the centre of gravity more than the kilos suggest.', ad:'سقف كربون بينزّل مركز الثقل أكتر من الأرقام.' },
    { id:'wide',   n:'Widebody kit',     a:'وايد بودي',        price:8500, wt:12,  grip:5, df:10, d:'Wider arches and bigger track: more mechanical grip, more drag.', ad:'رفارف أعرض ومحور أعرض: تماسك ميكانيكي أكتر ومقاومة هوا أكتر.' },
    { id:'full',   n:'Full carbon body', a:'بودي كربون كامل',  price:16000,wt:-48, grip:2, stab:2, d:'Every panel in carbon. The single biggest weight change you can buy.', ad:'كل قطعة في العربية كربون. أكبر تغيير في الوزن تقدر تشتريه.' },
    { id:'splitter', n:'Front splitter', a:'سبليتر أمامي', price:1600, wt:4, df:8, d:'A proper splitter under the nose: real front downforce, not a plastic lip.', ad:'سبليتر حقيقي تحت الأنف: داون فورس أمامي فعلي، مش ليب بلاستيك.' },
    { id:'diffuser', n:'Rear diffuser', a:'ديفيوزر خلفي', price:1900, wt:5, df:7, drag:-2, d:'A shaped diffuser: the air leaves clean under the car and drag comes down with it.', ad:'ديفيوزر متصمم: الهوا يطلع نضيف من تحت العربية والسحب يقل معاه.' },
    { id:'hoodvent', n:'Vented hood', a:'كبوت مفتوح', price:900, wt:-4, cool:1, drag:-1, d:'Louvres over the exhaust side: heat out of the bay and a little less lift at speed.', ad:'فتحات فوق ناحية العادم: الحرارة تطلع من الحوض ورفع أقل على السرعة.' },
  ]},
  tyres: { title:['Tyres','الإطارات'], opts:[
    { id:'street', n:'Street tyres',     a:'إطارات طريق',      price:0,    wt:0,   d:'All-round road tyre. Quiet, lasts long, average grip.', ad:'إطار طريق لكل الاستخدامات. هادي وبعيش ومتوسط التماسك.' },
    { id:'sport',  n:'Sport tyres',      a:'إطارات سبورت',     price:900,  wt:0,   grip:6,  d:'Softer compound: much more grip, wears faster.', ad:'خلطة أطرى: تماسك أكتر بكتير وبيتأكل أسرع.' },
    { id:'drift',  n:'Drift tyres',      a:'إطارات دريفت',     price:1200, wt:-2,  grip:-1, stab:-6, accelF:0.99, d:'Hard, narrow and happy to slide. Built to smoke, not to grip.', ad:'ناشفة وضيقة وبتحب التزحلق. معمولة للدخان مش للتماسك.' },
    { id:'semi',   n:'Semi-slicks',      a:'سيمي سليك',        price:2400, wt:-2,  grip:11, d:'Track-day tyre with road legality. Huge dry grip, scary in rain.', ad:'إطار حلبة مرخّص للطريق. تماسك جاف رهيب ومخيف في المطر.' },
    { id:'slick',  n:'Race slicks',      a:'سليك حلبة',        price:3800, wt:-4,  grip:16, d:'No tread at all. Maximum dry grip, useless on a wet road.', ad:'من غير نقشة خالص. أقصى تماسك جاف وبلا فايدة في المطر.' },
    { id:'drag',   n:'Drag radials',     a:'إطارات دراج',      price:3000, wt:-3,  grip:8, accelF:0.96, drag:0.02, d:'Sticky and tall for the launch: huge off the line, and it costs top speed.', ad:'ناشفة وطويلة للانطلاقة: خرجة جبارة، وبتخسر سرعة قصوى.' },
    { id:'touring', n:'Touring tyres', a:'كاوتش تورينج', price:500, wt:0, grip:1, drag:1, d:'Quiet, long-lasting all-seasons. Cheap to run, and they let go early.', ad:'هادية ومعمرة لكل الفصول. رخيصة في التشغيل، بس بتزحلق بدري.' },
    { id:'wets', n:'Wet tyres', a:'كاوتش مطر', price:1400, wt:1, grip:4, stab:2, d:'Deep grooves and a soft compound: grip in the rain when the slicks have none.', ad:'خطوط غويطة وخلطة طرية: ثبات في المطر لما السليك يبقى خطر.' },
    { id:'dragradial', n:'Drag radials', a:'كاوتش دراج', price:1600, wt:2, grip:6, accelF:0.94, d:'A soft sidewall that wrinkles and hooks: the launch a street tyre cannot give you.', ad:'جنب طري بيستجيب ويمسك: انطلاقة الكاوتش العادي مش بيديها.' },
    { id:'trackday', n:'Track-day semis', a:'سيمي تِراك', price:1900, wt:0, grip:5, stab:2, d:'A compound that comes in after one lap and stays there for twenty, without a slick\'s cold-start risk.', ad:'خلطة بتسخن بعد لفة وتفضل ثابتة عشرين لفة، من غير خطر السليك وهو بارد.' },
  ]},
  elec: { title:['Electronics','إلكترونيات'], opts:[
    { id:'stock',  n:'Stock electronics',a:'إلكترونيات ستوك',  price:0,    wt:0,   d:'Factory computers and driver aids. Safe and slow to react.', ad:'كمبيوترات وأنظمة المصنع. آمنة وبتتفاعل ببطء.' },
    { id:'launch', n:'Launch control',   a:'لانش كنترول',      price:1500, wt:3,   accelF:0.95, stab:1, d:'Holds the revs and feeds the power in: a repeatable launch every time.', ad:'بيثبّت اللفات ويدخل القدرة بالتدريج: انطلاقة متكررة كل مرة.' },
    { id:'drift',  n:'Drift mode',       a:'دريفت مود',        price:900,  wt:0,   grip:2, stab:-3, d:'Loosens the rear so it steps out when you ask. Not for the school run.', ad:'بيرخي الخلف عشان يفلت لما تطلب. مش للاستخدام اليومي.' },
    { id:'stand',  n:'Standalone ECU',   a:'ECU مستقل',        price:4200, wt:-1,  hpPct:5, stab:1, d:'Full control of fuel and spark: the key to making a big build drivable.', ad:'تحكم كامل في البنزين والشرارة: مفتاح إن البناء الكبير يبقى سهل السواقة.' },
    { id:'tc',     n:'Traction control', a:'تراكشن كنترول',    price:1200, wt:2,   accelF:0.97, stab:5, d:'Cuts power the moment a wheel spins: fewer wheelspin launches, more consistency.', ad:'بيقطع القدرة أول ما عجلة تلف: انطلاقات أقل فرفرة وثبات أعلى.' },
    { id:'data', n:'Data logger', a:'داتا لوجر', price:1500, wt:2, stab:1, d:'Logs every run so the next change is measured, not guessed.', ad:'بيسجل كل طلعة عشان التعديل الجاي يبقى بالقياس مش بالتخمين.' },
    { id:'gps', n:'GPS lap timer', a:'جير بي إس لفات', price:900, wt:1, stab:1, d:'Lap times to the tenth without a beacon: you see the change the moment it happens.', ad:'وقت اللفة لعشر الثانية من غير بيكو: تشوف الفرق أول ما يحصل.' },
  ]},
  safety: { title:['Bracing & safety','تقوية وحماية'], opts:[
    { id:'stock',  n:'No bracing',       a:'بدون تقوية',       price:0,    wt:0,   d:'The shell as it came.', ad:'الهيكل زي ما هو.' },
    { id:'strut',  n:'Strut brace',      a:'ستب بار',          price:450,  wt:3,   grip:2, stab:2, d:'Ties the front towers together so the shell flexes less in corners.', ad:'بيربط قواعد المساعدين قدام عشان الهيكل يلتوي أقل في المنحنيات.' },
    { id:'rollbar',n:'Roll bar',         a:'رول بار',          price:1800, wt:22,  grip:4, stab:6, d:'A proper bar behind the seats: stiffens the car and keeps the roof up if it goes wrong.', ad:'بار حقيقي ورا الكراسي: بيشد العربية وبيحافظ على السقف لو حصل حاجة.' },
    { id:'cage',   n:'Full roll cage',   a:'قفص حماية كامل',   price:3200, wt:38,  grip:7, stab:9, d:'Welded cage through the shell. The stiffest and heaviest thing you can bolt in.', ad:'قفص ملحوم في الهيكل. أشد وأتقل حاجة تقدر تركّبها.' },
    { id:'seats', n:'Bucket seats + harness', a:'كراسي بكت وحزام', price:2800, wt:-6, stab:3, grip:1, d:'A fixed-back bucket and a six-point harness: you stop bracing with your knees.', ad:'كرسي ثابت وحزام ست نقاط: تبطّل تسند بركبك.' },
    { id:'ext', n:'Fire extinguisher', a:'طفاية حريق', price:300, wt:3, d:'A small AFFF extinguisher on the tunnel. Cheap insurance on a built engine.', ad:'طفاية صغيرة على الكونسول. تأمين رخيص على محرك متعدل.' },
    { id:'tow', n:'Tow hooks + kill switch', a:'هوك سحب وقاطع كهربا', price:350, wt:2, stab:1, d:'A front and rear tow hook and an external battery cut-off: what a scrutineer looks for first.', ad:'هوك سحب قدام وورا وقاطع بطارية خارجي: أول حاجة الفاحص بيدوّر عليها.' },
  ]},
  lights: { title:['Lights','الإضاءة'], opts:[
    { id:'stock',  n:'Stock lights',     a:'إضاءة ستوك',       price:0,    wt:0,   d:'Halogen as the car came. Warm, cheap, dim.', ad:'هالوجين زي ما العربية نزلت. دافي ورخيص وضعيف.' },
    { id:'led',    n:'LED upgrade',      a:'إضاءة LED',        price:600,  wt:0,   d:'White, crisp and cheap to run. The sensible upgrade.', ad:'أبيض ونضيف ورخيص. الترقية المعقولة.' },
    { id:'xenon',  n:'Xenon HID',        a:'زينون',            price:900,  wt:1,   d:'Bright blue-white beam with a long reach on a dark road.', ad:'شعاع أزرق أبيض قوي ومدى طويل على طريق مظلم.' },
    { id:'laser',  n:'Laser headlights', a:'إضاءة ليزر',       price:2400, wt:0,   d:'Laser high beam: daylight at 600 metres. The most expensive way to see.', ad:'نور عالي ليزر: نهار على ٦٠٠ متر. أغلى طريقة تشوف بيها.' },
    { id:'drl', n:'DRL + indicators', a:'دي آر إل وإشارات', price:700, wt:1, d:'Sequential indicators and a proper daytime running strip.', ad:'إشارات سيكوينشال وشريط نهارى حقيقي.' },
    { id:'bar', n:'Light bar', a:'بار إضاءة', price:1100, wt:3, drag:1, d:'Four spots on a bar across the bumper: night-road light, and a little more drag.', ad:'أربع كشافات على بار في الأكصدام: إضاءة طريق ليلي، وسحب أكتر شوية.' },
    { id:'tail', n:'LED tail lights', a:'فوانيس خلفية LED', price:550, wt:0, d:'Brighter, faster-responding tail and brake lights. The car behind you sees you sooner.', ad:'فوانيس خلفية وفرامل أوضح وأسرع استجابة. اللي وراك بيشوفك أسرع.' },
    { id:'fogs', n:'Yellow fog lights', a:'كشافات شبورة صفراء', price:400, wt:2, d:'Low, wide yellow beam that cuts under fog and dust instead of bouncing off it.', ad:'شعاع أصفر واطي وعريض بيقطع الشبورة والتراب بدل ما ينعكس منهم.' },
  ]},
  audio: { title:['Sound','الصوت'], opts:[
    { id:'stock',  n:'Stock audio',      a:'صوت ستوك',         price:0,    wt:0,   d:'Factory speakers and head unit.', ad:'سماعات وكاسيت المصنع.' },
    { id:'prem',   n:'Premium system',   a:'نظام بريميوم',     price:1800, wt:12,  d:'Amps, a sub and sound deadening: the cabin you want on a long drive.', ad:'أمبليفاير وصب وود وعزل صوت: كابينة مريحة في المشاوير الطويلة.' },
    { id:'strip',  n:'Strip the audio',  a:'شيل الصوت',        price:0,    wt:-14, d:'Speakers, wiring and deadening out: fourteen kilos gone, and you hear the engine instead.', ad:'السماعات والضفيرة والعزل بره: ١٤ كيلو أقل، وتسمع المحرك بدالها.' },
    { id:'sub', n:'Sub + amp', a:'صب وأمبليفاير', price:1200, wt:14, d:'A sealed box and a mono amp: real low end, and fourteen kilos you feel.', ad:'بوكس مقفول وأمبليفاير مونو: بيز حقيقي، و١٤ كيلو تحس بيهم.' },
    { id:'amp', n:'Four-channel amp', a:'أمبليفاير ٤ قنوات', price:900, wt:6, d:'Real power to the doors: the stock head unit runs out of headroom long before the speakers do.', ad:'قدرة حقيقية للأبواب: الكاسيت الستوك بيقف قبل السماعات بكتير.' },
    { id:'comps', n:'Component speakers', a:'سماعات كومبوننت', price:700, wt:4, d:'Separate mid and tweeter with a proper crossover: the stage moves up onto the dash.', ad:'ميد وتويتر منفصلين مع كروس أوفر: المسرح الصوتي بيطلع على التابلوه.' },
    { id:'dsp', n:'DSP + tuning', a:'دي إس بي وضبط', price:1400, wt:2, d:'A digital processor with time alignment. The cheapest way to make a system sound twice its price.', ad:'بروسيسور ديجيتال بضبط توقيت. أرخص طريقة تخلي النظام يبان أغلى من تمنه.' },
  ]}
};

/* full titanium system slots in after the existing exhaust options */
const MECH_EXHAUST = ENGINE.exhaust.concat([
  { id:'titanium', name:'Full titanium', price:4200, hpFlat:22, tqFlat:18, wt:-16, airflow:20,
    desc:'Titanium from the manifold back: lighter than steel, better flow, and it sings.',
    ar:'عادم تيتانيوم كامل', arDesc:'تيتانيوم من المانيفولد لورا: أخف من الصاج وتدفق أحسن وصوته بيرن.' }
]);

/* two more finishes so matte and chrome are real choices, not labels */
FINISHES.push(
  { id:'chrome', name:'Chrome', price:3600, spec:1, flake:0, sat:1, ar:'كروم', arDesc:'مرايا حقيقية: بيوريك كل انعكاس في الاستوديو.', desc:'Real mirror finish: every reflection in the studio shows in the panel.' },
  { id:'wrap',   name:'Matte wrap', price:2400, spec:0.08, flake:0, sat:.85, ar:'لف مطفي', arDesc:'مطفي ناعم من غير لمعة خالص. بيخفي الخطوط وبيبرز الشكل.', desc:'Flat and soft with no shine at all. Hides scratches, shows shape.' }
);
