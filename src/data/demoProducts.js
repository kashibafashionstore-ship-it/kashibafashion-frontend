export const CATEGORIES = [
  'Cosmetics',
  'Baby Care',
  'Skin Care',
  'Hair Care',
  'Personal Care',
]

let n = 0
const p = (name, category, price) => ({ id: `demo-${++n}`, name, category, price })

export const DEMO_PRODUCTS = [
  // Cosmetics
  p('Matte Lipstick – Ruby Red', 'Cosmetics', 349),
  p('Kajal Smudge-proof', 'Cosmetics', 149),
  p('Compact Powder 20g', 'Cosmetics', 225),
  p('Liquid Foundation 30ml', 'Cosmetics', 499),
  p('Nail Polish', 'Cosmetics', 99),
  p('Mascara Volumizing', 'Cosmetics', 299),
  // Baby Care
  p('Baby Lotion 200ml', 'Baby Care', 215),
  p('Baby Powder 200g', 'Baby Care', 145),
  p('Baby Shampoo 100ml', 'Baby Care', 130),
  p('Baby Wipes (72 pcs)', 'Baby Care', 199),
  p('Diaper Pants M (20 pcs)', 'Baby Care', 349),
  p('Baby Oil 100ml', 'Baby Care', 110),
  // Skin Care
  p('Face Wash 100ml', 'Skin Care', 185),
  p('Sunscreen SPF 50 50g', 'Skin Care', 399),
  p('Moisturizer Cream 100g', 'Skin Care', 275),
  p('Vitamin C Serum 30ml', 'Skin Care', 549),
  p('Aloe Vera Gel 150g', 'Skin Care', 160),
  // Hair Care
  p('Shampoo 340ml', 'Hair Care', 320),
  p('Conditioner 180ml', 'Hair Care', 245),
  p('Hair Oil 200ml', 'Hair Care', 180),
  p('Hair Serum 100ml', 'Hair Care', 299),
  // Personal Care
  p('Body Wash 250ml', 'Personal Care', 235),
  p('Deodorant Spray 150ml', 'Personal Care', 199),
  p('Toothpaste 150g', 'Personal Care', 95),
  p('Hand Wash Refill 750ml', 'Personal Care', 125),
]
