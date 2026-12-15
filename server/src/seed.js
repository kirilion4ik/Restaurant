// DEMO DATA: the restaurant, menu, prices and contacts below are fictional placeholders.
// Replace them from the admin panel before launch.
import { fileURLToPath } from 'node:url'
import { db } from './db.js'
import { migrate } from './migrate.js'
import { hashPassword } from './auth.js'

const categories = [
  ['zakusky', 'Закуски', 'Starters', 'Невеликі порції для початку.', 'Small plates to begin with.'],
  ['supy', 'Борщі та супи', 'Borshch and soups', 'Гарячі страви з печі.', 'Hot bowls from the oven.'],
  ['osnovni', 'Основні страви', 'Mains', 'Ситні страви з місцевих продуктів.', 'Hearty plates from local produce.'],
  ['deserty', 'Десерти', 'Desserts', 'Солодке завершення.', 'A sweet finish.'],
  ['napoi', 'Напої', 'Drinks', 'Домашні напої.', 'House-made drinks.']
]

// [category, slug, sku, uk, en, descUk, descEn, price, weight, allergens, veg, featured]
// The client draws a plate for each of these slugs (client/src/plate/art.js); a photo uploaded in the admin panel replaces the drawing.
const dishes = [
  ['zakusky', 'salo-na-hrinkakh', 'ZAK-01', 'Сало на житніх грінках', 'Salo on rye toast',
    'Солоне сало, часник, житні грінки, зелена цибуля.', 'Cured pork fat, garlic, rye toast, spring onion.', '165.00', 160, ['gluten'], false, false],
  ['zakusky', 'oseledets-z-buriakom', 'ZAK-02', 'Оселедець із печеним буряком', 'Herring with roasted beetroot',
    'Слабосолений оселедець, печений буряк, сметана, цибуля.', 'Lightly cured herring, roasted beetroot, sour cream, onion.', '195.00', 220, ['fish', 'milk'], false, false],
  ['zakusky', 'solinnia', 'ZAK-03', 'Соління з діжки', 'Barrel pickles',
    'Огірки, помідори, капуста, часник і кріп.', 'Cucumbers, tomatoes, cabbage, garlic and dill.', '145.00', 250, [], true, false],
  ['supy', 'borshch-z-pampushkamy', 'SUP-01', 'Борщ із пампушками', 'Borshch with garlic buns',
    'Буряк, яловичина, квасоля, сметана та пампушки з часником.', 'Beetroot, beef, beans, sour cream and garlic buns.', '185.00', 400, ['gluten', 'milk'], false, true],
  ['supy', 'zelenyi-borshch', 'SUP-02', 'Зелений борщ', 'Green borshch',
    'Щавель, картопля, варене яйце, сметана.', 'Sorrel, potatoes, boiled egg, sour cream.', '165.00', 350, ['milk', 'egg'], true, false],
  ['osnovni', 'varenyky-z-kartopleiu', 'OSN-01', 'Вареники з картоплею', 'Varenyky with potato',
    'Ручне ліплення, картопля, смажена цибуля, сметана.', 'Hand-folded dumplings, potato, fried onion, sour cream.', '175.00', 300, ['gluten', 'milk'], true, true],
  ['osnovni', 'kotleta-po-kyivsky', 'OSN-02', 'Котлета по-київськи', 'Chicken Kyiv',
    'Куряче філе, вершкове масло з зеленню, картопляне пюре.', 'Chicken fillet, herb butter, mashed potato.', '295.00', 380, ['gluten', 'egg', 'milk'], false, true],
  ['osnovni', 'deruny', 'OSN-03', 'Деруни зі сметаною', 'Deruny with sour cream',
    'Хрусткі картопляні деруни, сметана, кріп.', 'Crisp potato pancakes, sour cream, dill.', '185.00', 300, ['gluten', 'egg', 'milk'], true, true],
  ['osnovni', 'holubtsi', 'OSN-04', 'Голубці в томаті', 'Holubtsi in tomato sauce',
    'Капустяний лист, свинина, рис, томатний соус.', 'Cabbage leaves, pork, rice, tomato sauce.', '225.00', 350, ['milk'], false, false],
  ['osnovni', 'banosh', 'OSN-05', 'Банош із бринзою', 'Banosh with bryndza',
    'Кукурудзяна крупа на вершках, бринза, гриби.', 'Cornmeal cooked in cream, bryndza cheese, mushrooms.', '215.00', 320, ['milk'], true, true],
  ['deserty', 'syrnyky', 'DES-01', 'Сирники з вишнею', 'Syrnyky with cherries',
    'Домашній сир, вишневий соус, сметана.', 'Curd cheese pancakes, cherry sauce, sour cream.', '165.00', 220, ['gluten', 'milk', 'egg'], true, true],
  ['deserty', 'medivnyk', 'DES-02', 'Медівник', 'Honey cake',
    'Тонкі медові коржі та сметанний крем.', 'Thin honey layers and sour cream filling.', '145.00', 160, ['gluten', 'milk', 'egg'], true, false],
  ['napoi', 'uzvar', 'NAP-01', 'Узвар', 'Uzvar',
    'Сушені яблука, груші та сливи, 0,4 л.', 'Dried apples, pears and plums, 0.4 l.', '75.00', null, [], true, false],
  ['napoi', 'kvas', 'NAP-02', 'Житній квас', 'Rye kvas',
    'Квас на житньому хлібі, 0,4 л.', 'Rye bread kvas, 0.4 l.', '70.00', null, ['gluten'], true, false],
  ['napoi', 'karpatskyi-chai', 'NAP-03', 'Карпатський чай', 'Carpathian tea',
    'Чебрець, м’ята й липовий цвіт, чайник.', 'Thyme, mint and linden blossom, pot.', '95.00', null, [], true, false]
]

const settings = {
  contacts: {
    demo: true,
    name: 'Полумисок',
    address: 'вул. Демонстраційна, 1, Київ',
    phone: '+380 44 000 00 00',
    email: 'info@polumysok.example',
    hours: { uk: 'Пн–Нд 12:00–22:00', en: 'Mon–Sun 12:00–22:00' },
    map_url: ''
  },
  home: {
    hero_title: { uk: 'Українська кухня на мальованій тарілці', en: 'Ukrainian cooking on a painted plate' },
    hero_text: {
      uk: 'Замовте з собою чи з доставкою по Києву або забронюйте стіл.',
      en: 'Order for pickup or delivery in Kyiv, or book a table.'
    },
    about_title: { uk: 'Про «Полумисок»', en: 'About Polumysok' },
    about_text: {
      uk: 'Полумисок — це глибока глиняна тарілка, з якої їдять гаряче. Ми взяли її за назву й за правило: страва має бути простою, гарячою та подана у своєму посуді.\n\n«Полумисок» — вигаданий демонстраційний ресторан. Меню, ціни й адреса наведені для прикладу.',
      en: 'A polumysok is a deep clay plate for hot food. We took it as our name and as a rule: a dish should be simple, hot and served on its own plate.\n\nPolumysok is a fictional demo restaurant. The menu, prices and address are samples.'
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
        `INSERT INTO categories (slug, name_uk, name_en, description_uk, description_en, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`, [...c, i])
      catIds[c[0]] = r.rows[0].id
    }
    for (const [i, d] of dishes.entries()) {
      const [cat, slug, sku, uk, en, duk, den, price, weight, allergens, veg, featured] = d
      await tx.query(
        `INSERT INTO dishes (category_id, slug, sku, name_uk, name_en, description_uk, description_en,
           price, weight_g, allergens, is_vegetarian, is_featured, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
        [catIds[cat], slug, sku, uk, en, duk, den, price, weight, allergens, veg, featured, i])
    }
    await tx.query(
      `INSERT INTO delivery_methods (code, name_uk, name_en, price, min_order, requires_address, sort_order) VALUES
       ('pickup', 'Самовивіз із ресторану', 'Pickup at the restaurant', 0, 0, false, 0),
       ('courier', 'Доставка кур’єром по Києву', 'Courier delivery in Kyiv', 90.00, 300.00, true, 1)`)
    await tx.query(
      `INSERT INTO payment_methods (code, name_uk, name_en, requires_integration, is_active, sort_order) VALUES
       ('on_receipt', 'Оплата під час отримання (картка або готівка)', 'Pay on receipt (card or cash)', false, true, 0),
       ('card_online', 'Карткою онлайн', 'Card online', true, false, 1)`)
    for (const [key, value] of Object.entries(settings)) {
      await tx.query('INSERT INTO site_settings (key, value) VALUES ($1, $2)', [key, JSON.stringify(value)])
    }
    const email = (process.env.ADMIN_EMAIL || 'admin@polumysok.test').toLowerCase()
    const password = process.env.ADMIN_PASSWORD || 'polumysok-admin-demo'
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
