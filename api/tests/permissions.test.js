import { test } from "node:test";
import assert from "node:assert/strict";
import { can } from "../src/config/permissions.js";

test("super admin can do everything", () => assert.ok(can("super_admin", "users.manage")));
test("manage implies view", () => assert.ok(can("operations_admin", "orders.view")));
test("customers have no admin permissions", () => assert.equal(can("customer", "orders.view"), false));
test("support staff cannot manage products", () => assert.equal(can("support_staff", "products.manage"), false));
test("content editor limited to content and reviews", () => { assert.ok(can("content_editor", "content.manage")); assert.equal(can("content_editor", "orders.manage"), false); });
