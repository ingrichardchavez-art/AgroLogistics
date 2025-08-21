import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  email: text("email").unique(),
  role: text("role").default("user"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plate: text("plate").notNull().unique(),
  type: text("type").notNull(), // truck, van, refrigerated
  capacity: decimal("capacity", { precision: 8, scale: 2 }).notNull(), // in tons
  currentLoad: decimal("current_load", { precision: 8, scale: 2 }).default("0"),
  status: text("status").notNull().default("idle"), // idle, active, maintenance, warning
  driverId: varchar("driver_id"),
  driverName: text("driver_name"),
  lastLocation: jsonb("last_location"), // {lat, lng, timestamp}
  fuelLevel: decimal("fuel_level", { precision: 5, scale: 2 }),
  temperature: decimal("temperature", { precision: 5, scale: 2 }), // for refrigerated vehicles
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address").notNull(),
  location: jsonb("location"), // {lat, lng}
  clientType: text("client_type").notNull(), // supplier, customer, distributor
  priority: text("priority").default("normal"), // low, normal, high, critical
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull(),
  clientName: text("client_name").notNull(),
  products: jsonb("products").notNull(), // [{name, quantity, unit, temperature?}]
  totalWeight: decimal("total_weight", { precision: 8, scale: 2 }),
  priority: text("priority").default("normal"),
  status: text("status").notNull().default("pending"), // pending, assigned, in_transit, delivered, cancelled
  pickupAddress: text("pickup_address").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  pickupLocation: jsonb("pickup_location"),
  deliveryLocation: jsonb("delivery_location"),
  scheduledPickup: timestamp("scheduled_pickup"),
  scheduledDelivery: timestamp("scheduled_delivery"),
  actualPickup: timestamp("actual_pickup"),
  actualDelivery: timestamp("actual_delivery"),
  specialInstructions: text("special_instructions"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const routes = pgTable("routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  vehicleId: varchar("vehicle_id"),
  driverId: varchar("driver_id"),
  orderIds: jsonb("order_ids").notNull(), // array of order IDs
  stops: jsonb("stops").notNull(), // [{orderId, address, location, type: pickup|delivery, estimatedTime}]
  status: text("status").default("planned"), // planned, active, completed, cancelled
  totalDistance: decimal("total_distance", { precision: 8, scale: 2 }),
  estimatedDuration: integer("estimated_duration"), // minutes
  efficiency: decimal("efficiency", { precision: 5, scale: 2 }), // percentage
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // delay, temperature, capacity, maintenance, traffic
  severity: text("severity").notNull(), // low, medium, high, critical
  title: text("title").notNull(),
  description: text("description").notNull(),
  vehicleId: varchar("vehicle_id"),
  routeId: varchar("route_id"),
  orderId: varchar("order_id"),
  isRead: boolean("is_read").default(false),
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const deliveries = pgTable("deliveries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull(),
  routeId: varchar("route_id"),
  vehicleId: varchar("vehicle_id"),
  status: text("status").notNull().default("scheduled"), // scheduled, in_transit, delivered, failed
  estimatedArrival: timestamp("estimated_arrival"),
  actualArrival: timestamp("actual_arrival"),
  timeWindow: jsonb("time_window"), // {start, end}
  deliveryNotes: text("delivery_notes"),
  signature: text("signature"),
  photos: jsonb("photos"), // array of photo URLs
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRouteSchema = createInsertSchema(routes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

export const insertDeliverySchema = createInsertSchema(deliveries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Vehicle = typeof vehicles.$inferSelect;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;

export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type Route = typeof routes.$inferSelect;
export type InsertRoute = z.infer<typeof insertRouteSchema>;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

export type Delivery = typeof deliveries.$inferSelect;
export type InsertDelivery = z.infer<typeof insertDeliverySchema>;
