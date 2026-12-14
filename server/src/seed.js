// DEMO DATA: the restaurant, menu, prices and contacts below are fictional placeholders.
// Replace them from the admin panel before launch.
import { fileURLToPath } from 'node:url'
import { db } from './db.js'
import { migrate } from './migrate.js'
import { hashPassword } from './auth.js'

const categories = [
  ['uzkodas', 'Uzkodas', 'Закуски', 'Starters', 'Mazas porcijas galda sākumam.', 'Небольшие порции, чтобы начать.', 'Small plates to begin with.'],
  ['zupas', 'Zupas', 'Супы', 'Soups', 'Siltas zupas pēc mājas receptēm.', 'Горячие супы по домашним рецептам.', 'Warm soups from home recipes.'],
  ['pamatedieni', 'Pamatēdieni', 'Основные блюда', 'Mains', 'Sātīgi ēdieni no vietējiem produktiem.', 'Сытные блюда из местных продуктов.', 'Hearty plates from local produce.'],
  ['deserti', 'Deserti', 'Десерты', 'Desserts', 'Saldais noslēgums.', 'Сладкое завершение.', 'A sweet finish.'],
  ['dzerieni', 'Dzērieni', 'Напитки', 'Drinks', 'Mājās gatavoti dzērieni.', 'Домашние напитки.', 'House-made drinks.']
]

// [category, slug, sku, lv, ru, en, descLv, descRu, descEn, price, weight, allergens, veg, featured]
const dishes = [
  ['uzkodas', 'rudzu-maize-ar-sviestu', 'UZK-01', 'Rudzu maize ar ķiploku sviestu', 'Ржаной хлеб с чесночным маслом', 'Rye bread with garlic butter',
    'Silta rudzu maize, ķiploku sviests ar dillēm.', 'Тёплый ржаной хлеб, чесночное масло с укропом.', 'Warm rye bread, garlic and dill butter.', '4.50', 180, ['gluten', 'milk'], true, false],
  ['uzkodas', 'siļķe-ar-biesi', 'UZK-02', 'Siļķe ar bietēm un krējumu', 'Сельдь со свёклой и сметаной', 'Herring with beetroot and sour cream',
    'Marinēta siļķe, cepta biete, krējums, sīpolu loki.', 'Маринованная сельдь, печёная свёкла, сметана, лук.', 'Marinated herring, roasted beetroot, sour cream, onion.', '7.90', 220, ['fish', 'milk'], false, true],
  ['uzkodas', 'pelekie-zirni', 'UZK-03', 'Pelēkie zirņi ar speķi', 'Серый горох со шпиком', 'Grey peas with bacon',
    'Tradicionālie pelēkie zirņi, kūpināts speķis, sīpoli.', 'Традиционный серый горох, копчёный шпик, лук.', 'Traditional grey peas, smoked bacon, onion.', '6.50', 250, [], false, true],
  ['zupas', 'aukstā-zupa', 'ZUP-01', 'Aukstā biešu zupa', 'Холодный свекольник', 'Cold beetroot soup',
    'Kefīrs, bietes, gurķis, dilles, vārīta ola un silti kartupeļi.', 'Кефир, свёкла, огурец, укроп, варёное яйцо и тёплый картофель.', 'Kefir, beetroot, cucumber, dill, boiled egg and warm potatoes.', '6.90', 350, ['milk', 'egg'], true, true],
  ['zupas', 'skabeņu-zupa', 'ZUP-02', 'Skābeņu zupa', 'Щавелевый суп', 'Sorrel soup',
    'Skābenes, kartupeļi, ola, krējums.', 'Щавель, картофель, яйцо, сметана.', 'Sorrel, potatoes, egg, sour cream.', '6.50', 350, ['milk', 'egg'], true, false],
  ['pamatedieni', 'karbonade', 'PAM-01', 'Cūkgaļas karbonāde', 'Свиная отбивная', 'Pork schnitzel',
    'Panēta karbonāde, cepti kartupeļi, skābēti kāposti.', 'Отбивная в панировке, жареный картофель, квашеная капуста.', 'Breaded pork, fried potatoes, sauerkraut.', '13.90', 420, ['gluten', 'egg'], false, true],
  ['pamatedieni', 'cepta-forele', 'PAM-02', 'Cepta forele', 'Жареная форель', 'Pan-fried trout',
    'Forele no Latvijas fermām, jaunie kartupeļi, dilles sviests.', 'Форель с латвийских ферм, молодой картофель, укропное масло.', 'Latvian farmed trout, new potatoes, dill butter.', '16.50', 380, ['fish', 'milk'], false, true],
  ['pamatedieni', 'kartupelu-pankukas', 'PAM-03', 'Kartupeļu pankūkas', 'Картофельные драники', 'Potato pancakes',
    'Kraukšķīgas pankūkas ar krējumu un brūklenēm.', 'Хрустящие драники со сметаной и брусникой.', 'Crispy pancakes with sour cream and lingonberries.', '9.50', 300, ['gluten', 'egg', 'milk'], true, false],
  ['pamatedieni', 'sautetas-cukas-ribinas', 'PAM-04', 'Sautētas cūkas ribiņas', 'Тушёные свиные рёбрышки', 'Braised pork ribs',
    'Ribiņas alū, grūbu putraimi, marinēti gurķi.', 'Рёбрышки в пиве, перловка, маринованные огурцы.', 'Ribs braised in beer, pearl barley, pickles.', '15.90', 450, ['gluten'], false, false],
  ['deserti', 'rupjmaizes-karums', 'DES-01', 'Rupjmaizes kārtojums', 'Десерт из ржаного хлеба', 'Rye bread trifle',
    'Rupjmaizes drupatas, putukrējums, dzērveņu ievārījums.', 'Крошка ржаного хлеба, взбитые сливки, клюквенное варенье.', 'Rye crumbs, whipped cream, cranberry jam.', '5.90', 200, ['gluten', 'milk'], true, true],
  ['deserti', 'biezpiena-sieriņš', 'DES-02', 'Biezpiena plātsmaize', 'Творожный пирог', 'Curd cheese pie',
    'Silta biezpiena plātsmaize ar rabarberiem.', 'Тёплый творожный пирог с ревенем.', 'Warm curd cheese pie with rhubarb.', '5.50', 180, ['gluten', 'milk', 'egg'], true, false],
  ['dzerieni', 'kvass', 'DZE-01', 'Mājas kvass', 'Домашний квас', 'House kvass',
    'Rudzu maizes kvass, 0,4 l.', 'Квас на ржаном хлебе, 0,4 л.', 'Rye bread kvass, 0.4 l.', '3.20', null, ['gluten'], true, false],
  ['dzerieni', 'bērzu-sula', 'DZE-02', 'Bērzu sula', 'Берёзовый сок', 'Birch sap',
    'Pavasara bērzu sula, 0,3 l.', 'Весенний берёзовый сок, 0,3 л.', 'Spring birch sap, 0.3 l.', '3.50', null, [], true, false],
  ['dzerieni', 'zāļu-tēja', 'DZE-03', 'Zāļu tēja', 'Травяной чай', 'Herbal tea',
    'Liepziedu un piparmētru tēja, kanna.', 'Чай из липового цвета и мяты, чайник.', 'Linden blossom and mint tea, pot.', '3.90', null, [], true, false]
]

const settings = {
  contacts: {
    demo: true,
    name: 'Liepa',
    address: 'Demo iela 1, Rīga, LV-1050',
    phone: '+371 2000 0000',
    email: 'info@liepa.example',
    hours: { lv: 'P–Sv 12:00–22:00', ru: 'Пн–Вс 12:00–22:00', en: 'Mon–Sun 12:00–22:00' },
    map_url: ''
  },
  home: {
    hero_title: { lv: 'Latviešu virtuve bez steigas', ru: 'Латышская кухня без спешки', en: 'Latvian cooking, unhurried' },
    hero_text: {
      lv: 'Pasūti līdzņemšanai vai piegādei, vai rezervē galdiņu.',
      ru: 'Закажите с собой или с доставкой, или забронируйте столик.',
      en: 'Order for pickup or delivery, or book a table.'
    },
    about_title: { lv: 'Par Liepu', ru: 'О Liepa', en: 'About Liepa' },
    about_text: {
      lv: 'Liepa ir izdomāts demo restorāns Rīgā. Ēdienkarte, cenas un adrese ir paraugs.',
      ru: 'Liepa — вымышленный демо-ресторан в Риге. Меню, цены и адрес приведены для примера.',
      en: 'Liepa is a fictional demo restaurant in Riga. The menu, prices and address are samples.'
    }
  }
}

export async function seed() {
  await migrate()
  const { rows } = await db.query('SELECT count(*)::int AS n FROM categories')
  if (rows[0].n > 0) return console.log('seed skipped: data exists')

  await db.tx(async (tx) => {
    const catIds = {}
    for (const [i, c] of categories.entries()) {
      const r = await tx.query(
        `INSERT INTO categories (slug, name_lv, name_ru, name_en, description_lv, description_ru, description_en, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`, [...c, i])
      catIds[c[0]] = r.rows[0].id
    }
    for (const [i, d] of dishes.entries()) {
      const [cat, slug, sku, lv, ru, en, dlv, dru, den, price, weight, allergens, veg, featured] = d
      await tx.query(
        `INSERT INTO dishes (category_id, slug, sku, name_lv, name_ru, name_en, description_lv, description_ru, description_en,
           price, weight_g, allergens, is_vegetarian, is_featured, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [catIds[cat], slug.normalize('NFD').replace(/[^a-z0-9-]/g, ''), sku, lv, ru, en, dlv, dru, den, price, weight, allergens, veg, featured, i])
    }
    await tx.query(
      `INSERT INTO delivery_methods (code, name_lv, name_ru, name_en, price, min_order, requires_address, sort_order) VALUES
       ('pickup', 'Saņemšana restorānā', 'Самовывоз из ресторана', 'Pickup at the restaurant', 0, 0, false, 0),
       ('courier', 'Kurjera piegāde Rīgā', 'Доставка курьером по Риге', 'Courier delivery in Riga', 3.50, 15.00, true, 1)`)
    await tx.query(
      `INSERT INTO payment_methods (code, name_lv, name_ru, name_en, requires_integration, is_active, sort_order) VALUES
       ('on_receipt', 'Maksājums saņemot (karte vai skaidra nauda)', 'Оплата при получении (карта или наличные)', 'Pay on receipt (card or cash)', false, true, 0),
       ('card_online', 'Karte tiešsaistē', 'Картой онлайн', 'Card online', true, false, 1)`)
    for (const [key, value] of Object.entries(settings)) {
      await tx.query('INSERT INTO site_settings (key, value) VALUES ($1, $2)', [key, JSON.stringify(value)])
    }
    const email = (process.env.ADMIN_EMAIL || 'admin@liepa.test').toLowerCase()
    const password = process.env.ADMIN_PASSWORD || 'liepa-admin-demo'
    await tx.query(
      `INSERT INTO users (email, password_hash, first_name, role_id) VALUES ($1, $2, 'Admin', 2)`,
      [email, await hashPassword(password)])
  })
  console.log('seed done')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await seed()
  await db.close()
}
