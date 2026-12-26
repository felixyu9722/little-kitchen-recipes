// Felix Yu · Little Kitchen Team — 全站中英双语切换模块 (CH / EN Switcher)
(function () {
  const LANG_KEY = "felix_kitchen_lang";
  let currentLang = "zh";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "zh") currentLang = saved;
  } catch (_) {}

  window.getKitchenLang = () => currentLang;

  const CSS = `
    .lang-toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 1.5px solid rgba(232, 173, 38, 0.72);
      background: #2F2823;
      color: #FBF7F0;
      font-size: 12.5px;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.16s, color 0.16s, transform 0.12s;
      flex-shrink: 0;
    }
    .lang-toggle-btn:hover {
      background: #E8AD26;
      color: #231E1B;
      transform: translateY(-1px);
    }
    .lang-toggle-btn .lang-active {
      color: #E8AD26;
    }
    .lang-toggle-btn:hover .lang-active {
      color: #231E1B;
    }
    @media (max-width: 720px) {
      .lang-toggle-btn { padding: 5px 10px; font-size: 12px; }
    }
    @media print {
      .lang-toggle-btn { display: none !important; }
    }
  `;
  const styleEl = document.createElement("style");
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  // 检测当前食谱 slug（若在首页则为 null）
  const pathMatch = window.location.pathname.match(/recipes\/([^/]+)/i);
  const slug = pathMatch ? pathMatch[1].toLowerCase() : null;

  // 6 道食谱的完整英文译文包（仅覆盖文本，完全保留中文 DOM 快照以便瞬时还原）
  const EN_RECIPES = {
    focaccia: {
      title: "Roasted Garlic & Rosemary Focaccia Bread",
      desc: "High-hydration (80%) no-knead stretch & fold focaccia. Crispy golden crust, open honeycomb crumb, topped with creamy roasted garlic confit, fresh rosemary, olives, and flaky Himalayan pink salt.",
      stats: [
        ["Hydration", "80% (400ml / 500g)"],
        ["Garlic Confit", "200°C (390°F) · 20 min"],
        ["High-Heat Bake", "230°C (440°F) · 20 min"],
        ["Recommended Pan", "23×33 cm (9×13 in)"]
      ],
      moldSummary: "🍳 Recommended Pan: <strong>33×23×2.5 cm Non-Stick Carbon Steel Pan</strong> (9×13 in)",
      moldRows: [
        "<span class='mold-tag best'>⭐ Best</span><strong>33×23×2.5 cm Non-Stick Carbon Steel Pan:</strong> Fast, even heat yields a crispy golden bottom crust at 230°C. Perfect for 500g flour.",
        "<span class='mold-tag'>🏠 Alt</span><strong>20×20×5 cm Square Pan / Cast Iron Skillet:</strong> Ideal for a half batch (250g flour) for a thicker, fluffier loaf.",
        "<span class='mold-tag warn'>⚠️ Tip</span><strong>Always line with Parchment Paper + Olive Oil:</strong> 80% hydration dough sticks easily to bare metal; oil-lined parchment lifts out cleanly."
      ],
      watchouts: [
        "<strong>1. Keep Water Warm, Not Hot (35–38°C):</strong> Above 45°C kills yeast. If it doesn't foam after 10 min, start over with fresh yeast.",
        "<strong>2. Sticky Wet Dough Is Normal — Do NOT Add Flour:</strong> 80% hydration creates the open airy crumb. Wet your hands with water when folding.",
        "<strong>3. Never Bake Raw Garlic at 230°C:</strong> Roast peeled cloves in olive oil at 200°C for 20 min first (Garlic Confit) so they turn sweet and creamy instead of bitter.",
        "<strong>4. Line Pan with Parchment + Generous Olive Oil:</strong> Prevents sticking and fries the bottom into a crisp golden crust.",
        "<strong>5. Cool on a Wire Rack for 10 Min:</strong> Remove from the hot pan right away so steam doesn't soften the crispy base."
      ],
      notePlaceholder: "Jot down your oven notes, e.g., My oven runs 10°C hot, 220°C for 18 min gives a perfect golden crust...",
      steps: [
        { title: "Yeast Activation / Blooming", body: "Whisk warm water, sugar, and yeast (crumble fresh yeast first) in a large bowl. Let sit for <strong>10 minutes</strong> until foamy on top.", tip: "<strong>Why:</strong> 35–38°C wakes yeast gently while sugar fuels it. A foamy layer confirms active yeast before mixing." },
        { title: "Mix Dough & First Rest (Autolyse)", body: "Add all-purpose flour, salt, and dough olive oil. Mix with a spatula until no dry flour remains (it will be sticky—don't add extra flour). Cover and rest <strong>30 minutes</strong> at room temp.", tip: "<strong>Why:</strong> 80% hydration makes focaccia pillowy. A 30-min autolyse lets flour hydrate and build gluten naturally with zero kneading." },
        { title: "Stretch & Fold + Bulk Fermentation", body: "Wet your hands, lift one side of the dough up and fold over the center. Rotate and repeat 4 times. Cover and proof in a warm spot for <strong>30–40 minutes</strong> until nearly doubled and bubbly.", tip: "<strong>Why:</strong> Stretch & fold aligns gluten strands to trap fermentation gas, building an open honeycomb crumb." },
        { title: "Make Roasted Garlic Confit", body: "While the dough proofs, place peeled garlic cloves, a pinch of rosemary, and mixed peppercorns in an ovenproof dish covered with <strong>40ml olive oil</strong>. Bake at <strong>200°C (390°F) for 20 minutes</strong> until soft and golden. Cool slightly.", tip: "<strong>Why:</strong> Slow oil-roasting turns sharp garlic sweet and spreadable while infusing the olive oil with rich aroma." },
        { title: "Pan Shaping & Final Proof", body: "Line a baking pan with oiled parchment paper. Gently transfer dough into the pan, oil your fingers, and coax it toward the corners. Cover for a final <strong>10–15 minute</strong> rest while preheating the oven to <strong>230°C (440°F)</strong>.", tip: "<strong>Why:</strong> Relaxing gluten prevents snap-back and lets air bubbles puff evenly before dimpling." },
        { title: "Dimpling, Toppings & High-Heat Bake", body: "Drizzle warm <strong>garlic-infused olive oil</strong> over the dough. Press fingertips straight down to the pan to create classic dimples and bubbles. Tuck in roasted garlic, olives, and rosemary, then sprinkle coarse Himalayan pink salt & pepper. Bake at <strong>230°C (440°F) for 20 minutes</strong> until deep golden and crisp.", tip: "<strong>Why:</strong> Dimples hold pools of garlic oil that crisp the crust at 230°C. Cool 10 min on a wire rack before slicing." }
      ]
    },
    fruitcake: {
      title: "Soft & Moist Mixed Fruit Butter Cake",
      desc: "Combines 3 beloved festive recipes: Creaming Method + Less Sugar option + Flour-Dredged Fruits so every slice is packed evenly from top to bottom with zero sinking, zero greasiness, and optional Alcohol-Free Rum Liquid Flavour!",
      stats: [
        ["Oven Temp", "160°C (320°F) · Low & Slow"],
        ["Bake Time", "50–60 minutes"],
        ["Recommended Tin", "7–8\" Round / 2× Loaf Pans"],
        ["Custom Options", "Less Sugar · Alcohol-Free"]
      ],
      moldSummary: "🍞 Recommended Pan: <strong>2× 20×10×7 cm Non-Stick Loaf Pans</strong> (or 7–8\" Round Tin)",
      moldRows: [
        "<span class='mold-tag best'>⭐ Best</span><strong>2× 20×10×7 cm Non-Stick Loaf Pans:</strong> Even heat for 250g flour batch, clean uniform slices for gifting.",
        "<span class='mold-tag'>🎁 Gift Alt</span><strong>Disposable Heavy Paper Loaf Pans:</strong> No greasing, no unmolding, no washing—tie a ribbon and gift directly!",
        "<span class='mold-tag warn'>⚠️ Tip</span><strong>Line metal tins with 2cm Parchment Overhang:</strong> High-sugar dried fruits caramelize and stick; parchment slings lift the cake out intact."
      ],
      watchouts: [
        "<strong>1. Stop Fruits From Sinking (2 Rules):</strong> Drain soaked fruits completely and pat dry with paper towels, then toss with <strong>1–2 tbsp flour</strong> before folding in.",
        "<strong>2. Prevent Curdling:</strong> Butter and eggs MUST be at room temperature (22–25°C). Add beaten eggs in 4–5 small additions, mixing fully each time.",
        "<strong>3. Rich But Never Greasy:</strong> Cream butter and sugar until pale and fluffy; let the baked cake mature wrapped overnight for peak moistness.",
        "<strong>4. Bake Low & Slow + Foil Tent:</strong> Bake at 160°C (320°F) and tent loosely with foil at 25–30 min once golden so the top never burns.",
        "<strong>5. Don't Overdo Rum Liquid Flavour:</strong> Concentrated essence tastes bitter if overused—stick to 1–1.5 tsp per 250g flour."
      ],
      notePlaceholder: "Record your oven temp, tin size, rum flavour brand, or soaking time notes...",
      steps: [
        { title: "Soak Mixed Dried Fruits (Alcohol-Free or Dark Rum)", body: "Chop large dried fruits into bite-sized pieces. Soak in <strong>orange juice + Rum Liquid Flavour</strong> (or Dark Rum) covered for <strong>at least 30 minutes (overnight is best)</strong>. Warm orange juice speeds up plumping.", tip: "<strong>Why:</strong> Plump soaked fruits keep the cake moist instead of drawing moisture out of the crumb during baking." },
        { title: "Drain & Dredge Fruits in Flour (No-Sink Secret)", body: "Drain fruits thoroughly (save leftover fragrant liquid for brushing!) and pat dry with paper towels. Toss with <strong>1–2 tbsp (15g)</strong> of the recipe's cake flour until evenly coated. Preheat oven to <strong>160°C (320°F)</strong> and line your tin.", tip: "<strong>Why:</strong> A dry flour coat absorbs surface moisture and creates friction so fruits stay suspended throughout the cake." },
        { title: "Cream Room-Temp Butter & Sugar", body: "Beat softened <strong>unsalted butter</strong>, caster sugar, brown sugar, and salt at medium speed for <strong>4–5 minutes</strong>, scraping the bowl halfway, until pale, fluffy, and feathery.", tip: "<strong>Why:</strong> Whipping microscopic air bubbles into butter gives a tender, light crumb while brown sugar adds warm caramel depth." },
        { title: "Emulsify Room-Temp Eggs Gradually", body: "Add beaten room-temperature eggs in <strong>4–5 gradual additions</strong>, beating well until fully emulsified after each pour. Stir in vanilla extract and orange zest.", tip: "<strong>Why:</strong> Adding eggs slowly prevents oil-water separation (curdling), keeping the baked crumb silky instead of oily." },
        { title: "Fold Dry Ingredients, Milk & Coated Fruits", body: "Sift remaining cake flour, baking powder, and optional spice. Alternate folding dry mix and milk into the butter batter gently until just combined. Fold in the flour-coated fruits & toasted nuts in 8–10 gentle strokes.", tip: "<strong>Why:</strong> A thick, well-emulsified batter supports the weight of the fruits without over-developing gluten." },
        { title: "Bake Low & Slow, Foil Tent & Mature Overnight", body: "Pour batter into the lined tin (70–80% full), smooth top, and tap twice. Bake at <strong>160°C (320°F) for 50–60 minutes</strong>, tenting with foil around 25–30 min once golden. Check center with a skewer. Brush warm top with reserved rum-orange liquid, cool, wrap tightly, and <strong>mature overnight</strong> before slicing!", tip: "<strong>Why:</strong> Resting overnight lets butter, citrus, and rum aroma meld evenly—slices stay neat and moist for days." }
      ]
    },
    panettone: {
      title: "Italian Christmas Panettone Bread",
      desc: "Known as the 'Hermès of Christmas Breads'—rich with egg yolks, fresh orange zest, and feather-light pull-apart cotton crumb. Switch seamlessly between Easy Home Method and Traditional Overnight Biga.",
      stats: [
        ["Oven Temp", "170–175°C (340°F)"],
        ["Bake Time", "35–42 minutes"],
        ["Panettone Mold", "2× Medium Paper Molds (11×9cm)"],
        ["Signature Step", "Upside-Down Cooling (2–3 hrs)"]
      ],
      moldSummary: "🧁 Recommended Mold: <strong>2× 11×9 cm Paper Panettone Molds</strong> (4.5×3.5 in)",
      moldRows: [
        "<span class='mold-tag best'>⭐ Best</span><strong>11×9 cm Paper Panettone Molds:</strong> No greasing needed, gentle heat, and lets you pierce skewers straight through the base to hang upside-down!",
        "<span class='mold-tag'>🏠 Alt</span><strong>6\" Deep Cake Tin + 5cm Parchment Collar:</strong> Works great if you don't have paper molds (unmold gently before skewering to hang).",
        "<span class='mold-tag warn'>⚠️ Tip</span><strong>Avoid Shallow Unlined Pans:</strong> Panettone rises dramatically—mold height must be at least 2× the initial dough height."
      ],
      watchouts: [
        "<strong>1. Must Use Osmotolerant (Gold) Instant Yeast:</strong> Regular yeast struggles in high-sugar, high-butter doughs.",
        "<strong>2. Late-Butter Method to Windowpane Stage:</strong> Knead dough to a rough membrane FIRST, then add softened butter in 2–3 batches until a thin windowpane forms.",
        "<strong>3. Control Dough Temp (22–24°C ideal, ≤ 26°C) + Mid-Bulk Fold:</strong> Chill milk & eggs in warm kitchens; fold the dough once gently at 35 min during bulk proof for taller structure.",
        "<strong>4. Hang Upside-Down Immediately After Baking:</strong> Pierce 2 sturdy skewers through the base and hang inverted for <strong>2–3 hours</strong> so the ultra-light dome never collapses.",
        "<strong>5. Cross-Score + Cold Butter Pat:</strong> Score a shallow cross on top and place a 5g cold butter pat in the center before baking; tent with foil around 18 min."
      ],
      notePlaceholder: "Record your mold size, proofing duration, oven quirks, or hanging setup...",
      steps: [
        { title: "Soak Fruits & Optional Overnight Biga", body: "<strong>Fruits:</strong> Soak raisins, cranberries, and candied orange peel in orange juice + Rum Flavour (or Dark Rum) for 30+ min, then drain and pat dry.<br/><strong>Biga Mode only:</strong> Mix Biga flour, water, and yeast into a shaggy dry dough. Rest 1 hr at room temp, then chill at <strong>4°C for 12–16 hours</strong>.", tip: "<strong>Why:</strong> Biga adds deep fermented aroma and keeps bread soft for days. <strong>Pro Flavor Hack:</strong> Swap 20–30g milk for <strong>plain yogurt + 2–3 drops white wine vinegar/lemon juice</strong> to mimic authentic Lievito Madre tang!" },
        { title: "Knead Main Dough + Late-Butter Windowpane", body: "Combine bread flour, sugar, honey, gold yeast, eggs/yolks, orange juice, milk, zest (and torn Biga if using). Knead 8–10 min to a rough membrane, then add salt and softened butter in 2–3 batches until smooth, elastic, and passing the <strong>windowpane test</strong>.", tip: "<strong>Why:</strong> Strong gluten development is essential to carry heavy butter, yolks, and dried fruits into feathery cotton strands." },
        { title: "Fold In Fruits & Bulk Fermentation (with Mid-Fold)", body: "Mix dried fruits in on low speed for 30 sec (or split dough in half for <strong>dual flavor: classic fruit + dark chocolate chips</strong>!). Proof covered at <strong>28°C for 60–90 minutes</strong> (do <strong>1 gentle fold at 35 min</strong>) until 2–2.5× in size.", tip: "<strong>Why:</strong> Rich doughs rise slower than regular bread—judge by doubled volume, not just the clock." },
        { title: "Divide, Shape & Final Proof in Molds", body: "Gently degas, divide into 2 portions (~340–360g each), tuck exposed raisins inside, round tightly, and place into paper Panettone molds (~half full). Proof in a warm humid spot (~30°C) for <strong>60–90 minutes</strong> until domes reach 80–90% of the rim.", tip: "<strong>Why:</strong> Hiding surface raisins prevents burnt bitter spots on the golden crust." },
        { title: "Cross-Score, Butter Pat & Bake", body: "Preheat oven to <strong>170–175°C (340°F)</strong>. Score a shallow cross on top and place a 5g cold butter pat in the center. Bake on the lower-middle rack for <strong>35–42 minutes</strong>, tenting with foil at ~18 min. Done when internal temp hits <strong>90–92°C</strong>.", tip: "<strong>Why:</strong> The cross-score and melting butter let the crown bloom evenly into a tall mushroom dome." },
        { title: "Hang Upside-Down to Cool (Crucial!)", body: "Immediately upon removing from the oven, pierce 2 long sturdy skewers parallel through the base (~2cm from bottom) and <strong>hang upside-down</strong> between two tall pots for <strong>2–3 hours</strong> until completely cool.", tip: "<strong>Why:</strong> Gravity gently stretches the delicate warm crumb downward as it sets, locking in the tall fluffy dome." }
      ]
    },
    madeleine: {
      title: "Classic French Madeleines (Orange / Honey Lemon)",
      desc: "No electric mixer required—just one hand whisk for café-worthy French tea cakes! Crisp scalloped edges, tender honey-citrus crumb, and the iconic tall belly hump. Switch Honey Lemon / Orange & Melted / Brown Butter.",
      stats: [
        ["Cold Rest", "Min 1 hr (Overnight best)"],
        ["Two-Stage Bake", "200°C (5m) → 180°C (6m)"],
        ["Yield (100g Flour)", "12 Standard Shells (1 Pan)"],
        ["Best Pan", "12-Cavity Carbon Steel Pan"]
      ],
      moldSummary: "🐚 Recommended Pan: <strong>12-Cavity Heavy Non-Stick Carbon Steel Pan</strong>",
      moldRows: [
        "<span class='mold-tag best'>⭐ Best</span><strong>12-Cavity Heavy Non-Stick Carbon Steel Pan:</strong> Fast heat transfer produces crisp golden ridges and tall humps, releases cleanly with a tap.",
        "<span class='mold-tag'>🏠 Alt</span><strong>Mini Muffin Tin / Cupcake Liners:</strong> No shell pan? Bake 12–14 min in mini muffin cups for the exact same delicious honey-citrus cake!",
        "<span class='mold-tag warn'>⚠️ Tip</span><strong>Avoid Soft Silicone Molds:</strong> Silicone insulates heat, causing pale soft edges and flatter humps (if using, place on a preheated tray +2–3 min)."
      ],
      watchouts: [
        "<strong>1. Chill Batter ≥ 1 Hour (Overnight Is Best):</strong> Ice-cold batter hitting a hot 200°C oven creates thermal shock—the #1 secret to the signature tall belly hump!",
        "<strong>2. Do NOT Over-Whip Eggs:</strong> Simply whisk eggs and sugar smoothly by hand; over-whipping causes coarse bubbles and cracked tops.",
        "<strong>3. Add Melted Butter Warm (45–55°C):</strong> Too hot cooks the eggs; too cold solidifies into lumps.",
        "<strong>4. Butter, Flour & Chill the Pan (10 Min):</strong> Even on non-stick pans, a thin butter-and-flour coat gives razor-sharp shell ridges and crisp edges.",
        "<strong>5. Fill 70–80% Full & Don't Overbake (10–12 Min):</strong> Pull them out as soon as edges are golden and humps spring back lightly."
      ],
      notePlaceholder: "Record your shell pan type, chilling hours, and exact bake minutes for the tallest hump...",
      steps: [
        { title: "Rub Citrus Zest into Sugar & Melt Butter", body: "Rub fresh lemon or orange zest into caster sugar with fingertips for 20 sec to release aromatic oils. Melt unsalted butter (or cook over medium-low heat until nutty golden brown for <strong>Beurre Noisette</strong>, then strain). Let cool to <strong>45–55°C</strong>.", tip: "<strong>Why:</strong> Sugar crystals bruise zest cells to unlock double the fresh citrus fragrance." },
        { title: "Whisk Eggs, Honey & Sifted Dry Ingredients", body: "Whisk room-temp eggs, honey, salt, and vanilla into the citrus sugar until smooth (don't whip foamy). Sift in cake flour and baking powder, whisking gently until just smooth.", tip: "<strong>Why:</strong> Honey locks in moisture so Madeleines stay tender at room temperature for 2–3 days." },
        { title: "Emulsify Warm Butter & Chill Batter", body: "Fold warm liquid butter (45–55°C) into the batter in 2–3 additions along with fresh citrus juice until glossy and ribbon-like. Transfer to a piping bag (or cover surface directly) and <strong>chill at 4°C for at least 1 hour (overnight best)</strong>.", tip: "<strong>Why:</strong> Thorough chilling hydrates flour, deepens citrus aroma, and sets up the dramatic oven thermal shock." },
        { title: "Grease, Flour & Chill Pan, Then Pipe", body: "Preheat oven to <strong>200°C (390°F)</strong>. Brush shell cavities thinly with softened butter, dust with flour, tap out excess, and chill pan for <strong>10 minutes</strong>. Pipe chilled batter into each shell <strong>70–80% full</strong> (~25–28g each).", tip: "<strong>Why:</strong> Cold pan + cold batter entering a blazing 200°C oven guarantees a tall, dramatic belly hump." },
        { title: "Two-Stage Bake & Unmold Warm", body: "Bake at <strong>200°C (390°F) for 5 minutes</strong> until humps rise visibly, then drop heat (without opening door) to <strong>180°C (355°F) for 5–7 minutes</strong> until edges turn golden. Rest 1–2 min, tap out onto a wire rack, and enjoy warm!", tip: "<strong>Storage:</strong> Keep airtight at room temp 3–4 days. Re-crisp at 160°C for 2–3 min to restore fresh-baked magic." }
      ]
    },
    buttercake: {
      title: "Classic Moist Butter Cake (Kek Mentega)",
      desc: "Nanyang's beloved nostalgic tea cake! Integrates 4 top-rated tutorials: toggle between Separated-Egg Meringue (cloud-soft & never dry) and Classic Creaming Method (rich traditional kopitiam crumb), plus optional fresh Lemon Zest.",
      stats: [
        ["Oven Temp", "160°C (320°F) · Even Bake"],
        ["Bake Time", "45–50 minutes"],
        ["Recommended Tin", "7\" or 8\" Square / Round Pan"],
        ["Best Served", "Warm or Matured Overnight"]
      ],
      moldSummary: "🍰 Recommended Pan: <strong>7\" or 8\" Square Non-Stick Cake Tin</strong> (or 8\" Round)",
      moldRows: [
        "<span class='mold-tag best'>⭐ Best</span><strong>7\" (18×18cm) or 8\" (20×20cm) Square Cake Tin:</strong> Classic Nanyang kopitiam square cuts with even baking and neat edges.",
        "<span class='mold-tag'>🏠 Alt</span><strong>2× 20×10×7 cm Non-Stick Loaf Pans:</strong> Great alternative for 200–250g flour batches.",
        "<span class='mold-tag warn'>⚠️ Tip</span><strong>Line Bottom & Sides with Parchment Paper:</strong> Ensures effortless unmolding; shiny light aluminum pans may need +3–5 min for golden color."
      ],
      watchouts: [
        "<strong>1. Soften Butter Just Right (22–24°C):</strong> Should indent easily with a finger without melting into liquid oil.",
        "<strong>2. Add Room-Temp Eggs Gradually:</strong> Add yolks/eggs one at a time, mixing fully each time to prevent curdling.",
        "<strong>3. Whip Meringue to Soft-Medium Peaks Only:</strong> In Separated-Egg mode, stop at glossy curved peaks—over-whipped whites crack the top and leave streaks.",
        "<strong>4. Zig-Zag with a Skewer Before Baking:</strong> Draw a skewer through the batter and tap twice to eliminate large air pockets for velvety fine crumb.",
        "<strong>5. Bake Low at 160°C + Wrap Warm Overnight:</strong> Prevents domed cracks; wrapping while slightly warm locks in moistness and doubles the butter aroma next day."
      ],
      notePlaceholder: "Record your butter brand (SCS / Golden Churn / Anchor), exact bake time, or preferred method...",
      steps: [
        { title: "Preheat Oven, Line Pan & Prep Room-Temp Ingredients", body: "Preheat oven to <strong>160°C (320°F)</strong> and line a 7–8\" square pan with parchment. Soften pure unsalted butter and bring eggs & milk to room temp. For <strong>Separated-Egg Mode</strong>, separate yolks and whites cleanly into grease-free bowls.", tip: "<strong>Why:</strong> Even a trace of yolk or oil in the egg white bowl prevents proper meringue whipping." },
        { title: "Cream Butter & Sugar Until Pale & Fluffy", body: "Beat softened butter, salt, and caster sugar (butter portion only for separated method) at medium speed for <strong>5–6 minutes</strong>, scraping sides twice, until pale cream-colored and feathery.", tip: "<strong>Why:</strong> Proper creaming traps tiny air bubbles so the butter cake tastes rich yet never heavy." },
        { title: "Emulsify Eggs, Milk & Sifted Flour", body: "<strong>Separated-Egg:</strong> Beat in yolks one by one, plus vanilla (and optional condensed milk).<br/><strong>Classic Creaming:</strong> Beat in whole eggs one at a time. Alternate folding sifted cake flour + baking powder with room-temp milk until smooth.", tip: "<strong>Why:</strong> Alternating dry and wet ingredients prevents gluten toughness and keeps the emulsion glossy." },
        { title: "Whip & Fold Meringue (Separated-Egg Only; Skip for Creaming)", body: "<em>(Skip to Step 5 if using Classic Creaming!)</em><br/>Add a few drops of lemon juice to egg whites, beat until foamy, add remaining sugar in 3 batches, and whip to <strong>glossy soft-medium peaks</strong>. Fold 1/3 into the yolk batter to lighten, then gently fold in the rest.", tip: "<strong>Why:</strong> Combines rich butter flavor with chiffon-like lightness so the cake stays cloud-soft even when cool." },
        { title: "Swirl Out Bubbles, Bake at 160°C & Mature", body: "Pour batter into lined pan, smooth top, draw a skewer through in a zig-zag, and tap twice. Bake at <strong>160°C (320°F) for 45–50 minutes</strong> (tent with foil at 30 min if golden). Test with a toothpick. Cool 5 min, lift out onto a rack, and wrap while slightly warm overnight!", tip: "<strong>Storage:</strong> Keeps soft 3 days airtight at room temp, or 7 days chilled (bring to room temp or microwave 10 sec before serving)." }
      ]
    },
    snowball: {
      title: "Melt-in-Mouth Snowball Cookies / Kuih Momo",
      desc: "100% Eggless, zero special molds required, melts instantly on your tongue! Switch between 3 iconic non-overlapping classics: 4-Ingredient CNY Kuih Momo, Christmas Walnut Snowballs, and Malaysian Ghee Biskut Suji Arab.",
      stats: [
        ["Oven Temp", "160–170°C (320–340°F)"],
        ["Bake Time", "16–20 min (Pale golden base)"],
        ["Yield (200g Flour)", "~28–32 Cookies (~12g each)"],
        ["Dietary", "100% Eggless · Melt-in-Mouth"]
      ],
      moldSummary: "🍪 Recommended Pan: <strong>Flat Baking Sheet + Parchment Paper</strong> (No Special Molds!)",
      moldRows: [
        "<span class='mold-tag best'>⭐ Easiest</span><strong>Flat Non-Stick Sheet Pan + Parchment:</strong> Hand-roll into smooth balls spaced 2cm apart—no cookie cutters or molds needed.",
        "<span class='mold-tag'>🥄 Pro Tool</span><strong>1-tbsp Scoop or Mini Ice-Cream Scoop:</strong> Portions uniform ~12g balls for bakery-perfect jars.",
        "<span class='mold-tag warn'>⚠️ Tip</span><strong>Never Grab Hot Cookies by Hand:</strong> Eggless shortbread is ultra-fragile fresh from the oven—rest 5–8 min on the tray to firm up."
      ],
      watchouts: [
        "<strong>1. Don't Overbake (Pale Top, Light Golden Base):</strong> Snowballs should stay pale white on top with a faint golden bottom—overbaking makes them hard.",
        "<strong>2. Toast Nuts First (Walnut Mode):</strong> Roast walnuts at 150°C for 8 min and cool before chopping for maximum crunch and aroma.",
        "<strong>3. Chill Soft Dough 15 Min in Warm Weather:</strong> Prevents balls from spreading flat in the oven.",
        "<strong>4. Double-Roll in Snow for Bright White Coating:</strong> Roll once while barely warm (sticks firmly), then roll a second time once 100% cool so the sugar never melts!",
        "<strong>5. 1:1 Milk Powder + Icing Sugar (Kuih Momo Secret):</strong> Doubles the milky aroma while cutting sweetness so you can snack effortlessly."
      ],
      notePlaceholder: "Record your favorite version (Kuih Momo / Walnut / Ghee), milk powder brand, or exact bake minutes...",
      steps: [
        { title: "Mix Butter / Ghee & Icing Sugar (No Whipping)", body: "Press softened unsalted butter (or pure Ghee), sifted icing sugar, salt, and vanilla together with a spatula until smooth (<strong>do not over-whip</strong>). For Walnut Mode, toast walnuts at 150°C for 8 min and chop finely.", tip: "<strong>Why:</strong> Ultra-fine icing sugar dissolves smoothly for that signature powdery melt-in-mouth texture." },
        { title: "Fold In Dry Ingredients to a Soft Dough", body: "Sift in flour (plus milk powder/cornstarch/walnuts per chosen mode) in 2 batches. Press gently into a cohesive, non-sticky soft dough (never knead!). Chill <strong>15 minutes</strong> if too soft in warm weather.", tip: "<strong>Why:</strong> Zero water and zero eggs mean virtually no gluten forms—each bite dissolves effortlessly." },
        { title: "Roll Uniform Balls & Bake", body: "Preheat oven to <strong>165°C (330°F)</strong> (160°C for Ghee Suji Arab). Roll ~12g portions into smooth balls, place 2cm apart on parchment, and bake <strong>16–20 minutes</strong> until set with a <strong>light golden bottom and pale top</strong>.", tip: "<strong>Why:</strong> Start checking bottoms at 15 min—as soon as bases turn light golden, pull them out." },
        { title: "Rest to Firm Up & Double-Roll in Snow", body: "Rest on the baking sheet for <strong>5–8 minutes</strong> so cookies firm up. Roll once while gently warm in sifted icing sugar (or 1:1 milk powder + icing sugar for Kuih Momo). Cool completely on a rack, then roll a <strong>second time</strong> for a snowy finish. Store airtight 2–3 weeks!", tip: "<strong>Why:</strong> Rolling too hot melts sugar into a damp glaze; warm coat + cool second coat stays snowy white for weeks." }
      ]
    }
  };

  // 保存中文原始快照，切换回 ZH 时 100% 精准还原
  const zhSnapshots = new WeakMap();
  function setTextWithSnapshot(el, enHtml, isHtml) {
    if (!el) return;
    if (!zhSnapshots.has(el)) {
      zhSnapshots.set(el, isHtml ? el.innerHTML : el.textContent);
    }
    if (currentLang === "en") {
      if (isHtml) el.innerHTML = enHtml;
      else el.textContent = enHtml;
    } else {
      const orig = zhSnapshots.get(el);
      if (isHtml) el.innerHTML = orig;
      else el.textContent = orig;
    }
  }

  // 动态翻译配料行（当用户改变面粉克数或切换模式时自动触发）
  function translateIngredientList(ul) {
    if (!ul) return;
    ul.querySelectorAll(".ing-item").forEach(li => {
      const strong = li.querySelector("label strong");
      const enSpan = li.querySelector(".ing-name-en");
      const amtEl = li.querySelector(".ing-amt");
      if (!strong || !enSpan) return;

      if (!strong.dataset.zhName) {
        strong.dataset.zhName = strong.textContent;
        enSpan.dataset.enName = enSpan.textContent;
      }
      if (amtEl && !amtEl.dataset.zhAmt) {
        amtEl.dataset.zhAmt = amtEl.innerHTML;
      }

      if (currentLang === "en") {
        strong.textContent = enSpan.dataset.enName;
        enSpan.textContent = strong.dataset.zhName;
        if (amtEl) {
          amtEl.innerHTML = amtEl.dataset.zhAmt
            .replace(/约\s*/g, "~")
            .replace(/瓣\s*cloves/g, "cloves")
            .replace(/瓣/g, "cloves")
            .replace(/颗橙/g, "oranges")
            .replace(/颗/g, "pcs")
            .replace(/蛋黄/g, "yolks")
            .replace(/全蛋/g, "whole egg")
            .replace(/少许\s*A pinch/g, "A pinch")
            .replace(/少许\s*To taste/g, "To taste")
            .replace(/适量\s*As desired/g, "As desired")
            .replace(/适量\s*To finish/g, "To finish")
            .replace(/少许/g, "A little")
            .replace(/适量/g, "To taste");
        }
      } else {
        strong.textContent = strong.dataset.zhName;
        enSpan.textContent = enSpan.dataset.enName;
        if (amtEl && amtEl.dataset.zhAmt) amtEl.innerHTML = amtEl.dataset.zhAmt;
      }
    });
  }

  function applyHomeTranslations() {
    const search = document.getElementById("searchInput");
    if (search) {
      if (!search.dataset.zhPh) search.dataset.zhPh = search.placeholder;
      search.placeholder = currentLang === "en"
        ? "Search recipes (Focaccia, Butter Cake, Panettone, Cookies)..."
        : search.dataset.zhPh;
    }

    const cap = document.querySelector(".banner-caption > span:first-child");
    setTextWithSnapshot(cap, "<strong>Welcome to Little Kitchen!</strong> Tie on your apron and bake warm, fragrant treats with Felix &amp; Cat Chef 🐾", true);

    const tag = document.querySelector(".banner-tagline");
    setTextWithSnapshot(tag, "👨‍🍳 Little Chef On Duty · Cook · Learn · Share", false);

    const hint = document.querySelector(".toolbar-hint");
    setTextWithSnapshot(hint, "✨ Try clicking any blank spot for cute kitchen surprises!", false);

    const fNotice = document.querySelector(".footer-notice");
    setTextWithSnapshot(fNotice, "<strong>🔓 Open Sharing / No Copyright Notice:</strong> All recipes &amp; interactive scalers here are <strong>free of copyright</strong>—feel free to copy, print, adapt, and share with fellow home bakers.", true);

    const fSub = document.querySelector(".footer-sub");
    setTextWithSnapshot(fSub, "Original video copyrights belong to their respective YouTube creators. Please support them via the video links · Felix Yu Little Kitchen Team (Cook · Learn · Share) 🐾", false);
  }

  function applyRecipeTranslations() {
    const dict = EN_RECIPES[slug];
    if (!dict) return;

    const backLink = document.querySelector(".back-link");
    setTextWithSnapshot(backLink, "← Back to Recipes Home<small>Felix Yu · Little Kitchen Team</small>", true);

    setTextWithSnapshot(document.querySelector(".hero h1"), dict.title, false);
    setTextWithSnapshot(document.querySelector(".hero-desc"), dict.desc, true);

    const statEls = document.querySelectorAll(".hero .stat");
    dict.stats.forEach((pair, i) => {
      if (!statEls[i]) return;
      setTextWithSnapshot(statEls[i].querySelector(".stat-label"), pair[0], false);
      setTextWithSnapshot(statEls[i].querySelector(".stat-val"), pair[1], false);
    });

    // Mold accordion
    setTextWithSnapshot(document.querySelector(".mold-accordion summary > span:first-child"), dict.moldSummary, true);
    setTextWithSnapshot(document.querySelector(".mold-summary-hint"), "Tips & Alts", false);
    const moldRows = document.querySelectorAll(".mold-row");
    dict.moldRows.forEach((html, i) => setTextWithSnapshot(moldRows[i], html, true));

    // Watchouts & Personal Notes
    setTextWithSnapshot(document.querySelector(".alert-card h2"), "⚠️ Critical Watch-Outs &amp; Pro Tips", true);
    const wItems = document.querySelectorAll(".watchout-list li");
    dict.watchouts.forEach((html, i) => setTextWithSnapshot(wItems[i], html, true));

    setTextWithSnapshot(document.querySelector(".my-note-wrap label > span:first-child"), "📝 Personal Kitchen Notes (Auto-Saved Locally)", false);
    setTextWithSnapshot(document.getElementById("exportNoteBtn"), "💾 Export .txt", false);
    setTextWithSnapshot(document.getElementById("importNoteBtn"), "📂 Import .txt", false);

    const noteArea = document.getElementById("personalRecipeNote");
    if (noteArea) {
      if (!noteArea.dataset.zhPh) noteArea.dataset.zhPh = noteArea.placeholder;
      noteArea.placeholder = currentLang === "en" ? dict.notePlaceholder : noteArea.dataset.zhPh;
    }

    // Section H2s
    document.querySelectorAll(".card h2").forEach(h2 => {
      const enSub = h2.querySelector(".h2-en");
      if (!enSub) return;
      const emoji = (h2.textContent.trim().match(/^[^\u4e00-\u9fa5A-Za-z0-9]+/) || [""])[0];
      setTextWithSnapshot(h2, `${emoji} ${enSub.textContent}`, false);
    });

    // Scaler label
    const flourLbl = document.querySelector(".scaler-row label");
    setTextWithSnapshot(flourLbl, "Target Flour Weight<small>Auto-scales every ingredient</small>", true);

    // Steps
    const stepCards = document.querySelectorAll(".step-card");
    dict.steps.forEach((st, i) => {
      const card = stepCards[i];
      if (!card) return;
      setTextWithSnapshot(card.querySelector(".step-title"), st.title, false);
      setTextWithSnapshot(card.querySelector(".step-body"), st.body, true);
      setTextWithSnapshot(card.querySelector(".tip-box"), st.tip, true);
    });

    // Footer
    const fNotice = document.querySelector(".footer-notice");
    setTextWithSnapshot(fNotice, "<strong>🔓 Open Sharing / No Copyright Notice:</strong> This recipe &amp; scaler are shared freely with <strong>no copyright restrictions</strong>—copy, print, adapt, and share with friends.", true);
    const fSub = document.querySelector(".footer-sub");
    setTextWithSnapshot(fSub, "Reference video copyrights belong to their YouTube creators · Felix Yu Little Kitchen Team (Cook · Learn · Share) 🐾", false);

    // Ingredients
    document.querySelectorAll(".ing-list").forEach(translateIngredientList);
  }

  function applyToolboxAndPrintLabels() {
    const isEn = currentLang === "en";
    const mapText = [
      [".kt-fab > span:first-child", isEn ? "🐾 Chef Toolbox" : "🐾 小厨工具箱"],
      [".kt-head-title", isEn ? "🍅 Chef Toolbox" : "🍅 喵大厨随身工具箱"],
      [".kt-tab[data-pane='timer']", isEn ? "⏱ Timers" : "⏱ 倒计时"],
      [".kt-tab[data-pane='unit']", isEn ? "⚖️ Units" : "⚖️ 单位换算"],
      [".kt-tab[data-pane='pan']", isEn ? "📐 Pan Scale" : "📐 烤盘换算"],
      ["#ktTestBell", isEn ? "🔊 Bell" : "🔊 试听铃声"],
      ["#ktAddTimerBtn", isEn ? "+ Start" : "＋ 开始"],
      ["#ktPanApplyBtn", isEn ? "✨ Apply to Recipe" : "✨ 一键套用到本页配方"],
      ["#rqaPrintSimpleBtn", isEn ? "📄 Simple Print / PDF" : "📄 简易版打印 / PDF"],
      ["#rqaPrintFullBtn", isEn ? "🖨️ Full Print / PDF" : "🖨️ 完整版打印 / PDF"],
      ["#rqaShareBtn", isEn ? "🔗 Share Link" : "🔗 分享链接 Share"]
    ];
    mapText.forEach(([sel, txt]) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = txt;
    });
  }

  function updateToggleButtonUI(btn) {
    if (!btn) return;
    btn.innerHTML = currentLang === "zh"
      ? `🌐 <span class="lang-active">中</span> / EN`
      : `🌐 中 / <span class="lang-active">EN</span>`;
  }

  function applyAll() {
    document.documentElement.lang = currentLang === "en" ? "en" : "zh-CN";
    if (!slug) applyHomeTranslations();
    else applyRecipeTranslations();
    applyToolboxAndPrintLabels();
    document.querySelectorAll(".lang-toggle-btn").forEach(updateToggleButtonUI);
    window.dispatchEvent(new CustomEvent("felix-lang-change", { detail: { lang: currentLang } }));
  }

  // 挂载「🌐 中 / EN」切换按钮到顶部导航栏
  function mountSwitcher() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-toggle-btn";
    btn.title = "Switch Language / 切换中英文";
    updateToggleButtonUI(btn);
    btn.addEventListener("click", () => {
      currentLang = currentLang === "zh" ? "en" : "zh";
      try { localStorage.setItem(LANG_KEY, currentLang); } catch (_) {}
      applyAll();
    });

    const navControls = document.querySelector(".nav-controls");
    const navInner = document.querySelector(".navbar-inner");
    const topInner = document.querySelector(".topbar-inner");
    if (navControls) {
      navControls.appendChild(btn);
    } else if (navInner) {
      navInner.appendChild(btn);
    } else if (topInner) {
      const ytBar = topInner.querySelector(".yt-links-bar");
      if (ytBar) topInner.insertBefore(btn, ytBar);
      else topInner.appendChild(btn);
    }
  }

  // 监听配料列表动态重渲染（如输入面粉克数或切换模式时自动保持英文）
  if (slug) {
    const observer = new MutationObserver(() => {
      if (currentLang === "en") {
        document.querySelectorAll(".ing-list").forEach(translateIngredientList);
      }
    });
    document.querySelectorAll(".ing-list, #preFermentWrap, #meringueWrap").forEach(el => {
      observer.observe(el, { childList: true, subtree: true });
    });
  }

  mountSwitcher();
  applyAll();
})();
