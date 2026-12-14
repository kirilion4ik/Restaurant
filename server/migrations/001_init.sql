CREATE TABLE roles (
  id smallint PRIMARY KEY,
  name text NOT NULL UNIQUE
);

INSERT INTO roles (id, name) VALUES (1, 'customer'), (2, 'admin');

CREATE TABLE users (
  id serial PRIMARY KEY,
  email text NOT NULL UNIQUE CHECK (email = lower(email) AND position('@' in email) > 1),
  password_hash text NOT NULL,
  first_name text NOT NULL CHECK (length(first_name) BETWEEN 1 AND 80),
  last_name text NOT NULL DEFAULT '' CHECK (length(last_name) <= 80),
  phone text NOT NULL DEFAULT '' CHECK (length(phone) <= 32),
  role_id smallint NOT NULL DEFAULT 1 REFERENCES roles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions(user_id);

CREATE TABLE addresses (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  street text NOT NULL CHECK (length(street) BETWEEN 3 AND 200),
  city text NOT NULL DEFAULT 'Rīga' CHECK (length(city) <= 80),
  postal_code text NOT NULL DEFAULT '' CHECK (length(postal_code) <= 16),
  is_default boolean NOT NULL DEFAULT false
);
CREATE INDEX addresses_user_idx ON addresses(user_id);

CREATE TABLE categories (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  name_lv text NOT NULL,
  name_ru text NOT NULL,
  name_en text NOT NULL,
  description_lv text NOT NULL DEFAULT '',
  description_ru text NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE dishes (
  id serial PRIMARY KEY,
  category_id integer NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  sku text NOT NULL UNIQUE CHECK (length(sku) BETWEEN 2 AND 32),
  name_lv text NOT NULL,
  name_ru text NOT NULL,
  name_en text NOT NULL,
  description_lv text NOT NULL DEFAULT '',
  description_ru text NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  weight_g integer CHECK (weight_g > 0),
  allergens text[] NOT NULL DEFAULT '{}',
  is_vegetarian boolean NOT NULL DEFAULT false,
  is_available boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX dishes_category_idx ON dishes(category_id, sort_order);
CREATE INDEX dishes_featured_idx ON dishes(is_featured) WHERE is_featured;

CREATE TABLE dish_images (
  id serial PRIMARY KEY,
  dish_id integer NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  path text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE INDEX dish_images_dish_idx ON dish_images(dish_id, sort_order);

CREATE TABLE carts (
  id serial PRIMARY KEY,
  user_id integer NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cart_items (
  cart_id integer NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  dish_id integer NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 50),
  PRIMARY KEY (cart_id, dish_id)
);

CREATE TABLE delivery_methods (
  id serial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name_lv text NOT NULL,
  name_ru text NOT NULL,
  name_en text NOT NULL,
  price numeric(10,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  min_order numeric(10,2) NOT NULL DEFAULT 0 CHECK (min_order >= 0),
  requires_address boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE payment_methods (
  id serial PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name_lv text NOT NULL,
  name_ru text NOT NULL,
  name_en text NOT NULL,
  -- online providers stay inactive until an integration is configured
  requires_integration boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE orders (
  id serial PRIMARY KEY,
  user_id integer REFERENCES users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','processing','shipped','completed','cancelled')),
  first_name text NOT NULL CHECK (length(first_name) BETWEEN 1 AND 80),
  last_name text NOT NULL CHECK (length(last_name) BETWEEN 1 AND 80),
  phone text NOT NULL CHECK (length(phone) BETWEEN 5 AND 32),
  email text NOT NULL CHECK (position('@' in email) > 1),
  delivery_method_id integer NOT NULL REFERENCES delivery_methods(id),
  payment_method_id integer NOT NULL REFERENCES payment_methods(id),
  address text CHECK (length(address) <= 300),
  comment text NOT NULL DEFAULT '' CHECK (length(comment) <= 1000),
  subtotal numeric(10,2) NOT NULL CHECK (subtotal >= 0),
  delivery_price numeric(10,2) NOT NULL CHECK (delivery_price >= 0),
  total numeric(10,2) NOT NULL CHECK (total >= 0),
  locale text NOT NULL DEFAULT 'lv' CHECK (locale IN ('lv','ru','en')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_user_idx ON orders(user_id, created_at DESC);
CREATE INDEX orders_status_idx ON orders(status, created_at DESC);

CREATE TABLE order_items (
  id serial PRIMARY KEY,
  order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  dish_id integer REFERENCES dishes(id) ON DELETE SET NULL,
  name text NOT NULL,
  unit_price numeric(10,2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 50),
  line_total numeric(10,2) NOT NULL CHECK (line_total >= 0)
);
CREATE INDEX order_items_order_idx ON order_items(order_id);
CREATE INDEX order_items_dish_idx ON order_items(dish_id);

CREATE TABLE reservations (
  id serial PRIMARY KEY,
  user_id integer REFERENCES users(id) ON DELETE SET NULL,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  phone text NOT NULL CHECK (length(phone) BETWEEN 5 AND 32),
  email text NOT NULL CHECK (position('@' in email) > 1),
  guests integer NOT NULL CHECK (guests BETWEEN 1 AND 20),
  reserved_at timestamptz NOT NULL,
  comment text NOT NULL DEFAULT '' CHECK (length(comment) <= 1000),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reservations_time_idx ON reservations(reserved_at);
CREATE INDEX reservations_user_idx ON reservations(user_id);

CREATE TABLE site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);
