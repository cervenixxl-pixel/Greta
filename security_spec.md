# Security Specification - Great Food For You

## Data Invariants
1. **Menu Items**:
   - Must contain a valid category from the defined set.
   - Price must be a positive number.
   - Restricted to Admin for all write operations.
2. **Orders**:
   - `userId` must match the authenticated user's UID (unless written by Admin).
   - `status` transitions must follow the designated flow.
   - `total` must be a positive number.
   - Must have a `createdAt` timestamp.
3. **Campaigns**:
   - `startDate` and `endDate` must be valid timestamps.
   - Restricted to Admin for all write operations.
4. **Loyalty Users**:
   - Documents are keyed by `userId`.
   - Users can only read their own loyalty data.
   - Updates are restricted to Admin (or system logic).

## The "Dirty Dozen" Payloads

### 1. Identity Spoofing - Order Creation
**Scenario**: User tries to create an order for another user.
**Payload**:
```json
{
  "userId": "attacker_uid",
  "items": [],
  "total": 50.0,
  "status": "pending",
  "createdAt": "SERVER_TIMESTAMP"
}
```
*Target Path*: `/orders/some_id` (where `auth.uid != "attacker_uid"`)
*Expected*: `PERMISSION_DENIED`

### 2. Privilege Escalation - Menu Update
**Scenario**: Non-admin user tries to update a menu item price.
**Payload**:
```json
{
  "price": 0.01
}
```
*Target Path*: `/menu_items/1`
*Expected*: `PERMISSION_DENIED`

### 3. State Shortcutting - Order Status
**Scenario**: User tries to mark their own order as 'delivered'.
**Payload**:
```json
{
  "status": "delivered"
}
```
*Target Path*: `/orders/user_order_id`
*Expected*: `PERMISSION_DENIED` (Only admin/driver should change this)

### 4. Resource Poisoning - Campaign Body
**Scenario**: Attacker tries to inject a massive string into a campaign body.
**Payload**:
```json
{
  "body": "A".repeat(1000 * 1024) 
}
```
*Target Path*: `/campaigns/campaign_id`
*Expected*: `PERMISSION_DENIED` (Due to size limits)

### 5. Invalid Type - Order Total
**Scenario**: Attacker tries to set a string for order total.
**Payload**:
```json
{
  "total": "free"
}
```
*Target Path*: `/orders/new_order`
*Expected*: `PERMISSION_DENIED`

### 6. Missing Required Field - MenuItem
**Scenario**: Attacker tries to create a menu item without a price.
**Payload**:
```json
{
  "name": "Ghost Burger",
  "category": "Burgers"
}
```
*Target Path*: `/menu_items/ghost`
*Expected*: `PERMISSION_DENIED`

### 7. PII Leak - Unauthorized Loyalty Read
**Scenario**: User tries to read another user's loyalty data.
*Target Path*: `/loyalty/other_user_id`
*Expected*: `PERMISSION_DENIED`

### 8. Shadow Update - Ghost Field
**Scenario**: User tries to add an `isAdmin` field to their profile/loyalty doc.
**Payload**:
```json
{
  "isAdmin": true
}
```
*Target Path*: `/loyalty/user_id`
*Expected*: `PERMISSION_DENIED`

### 9. Invalid Category - MenuItem
**Scenario**: Attacker tries to create a menu item with a junk category.
**Payload**:
```json
{
  "name": "Trash",
  "price": 10,
  "category": "IllegalCategory",
  "id": "trash"
}
```
*Target Path*: `/menu_items/trash`
*Expected*: `PERMISSION_DENIED`

### 10. Temporal Integrity - Future Order
**Scenario**: User tries to set a custom `createdAt` in the future.
**Payload**:
```json
{
  "createdAt": "2099-01-01T00:00:00Z"
}
```
*Expected*: `PERMISSION_DENIED` (Must be `request.time`)

### 11. ID Poisoning
**Scenario**: Attacker tries to create a document with a 2KB ID string.
*Target Path*: `/orders/` + "A".repeat(2048)
*Expected*: `PERMISSION_DENIED`

### 12. Unauthenticated Write
**Scenario**: Non-signed in user tries to place an order.
*Expected*: `PERMISSION_DENIED`

## The Test Runner (firestore.rules.test.ts)

```typescript
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'studio-665177133-22486',
    firestore: {
      rules: require('fs').readFileSync('firestore.rules', 'utf8'),
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe('Firestore Security Rules', () => {
  const adminEmail = 'cervenixxl@gmail.com';
  const userUid = 'user_123';
  const otherUid = 'user_456';

  test('Order Creation - Identity Spoofing', async () => {
    const context = testEnv.authenticatedContext(userUid, { email: 'user@example.com' });
    await assertFails(setDoc(doc(context.firestore(), 'orders/o1'), {
      userId: otherUid,
      total: 10,
      status: 'pending',
      createdAt: new Date(),
      items: []
    }));
  });

  test('Menu Items - Admin Only Write', async () => {
    const context = testEnv.authenticatedContext(userUid, { email: 'user@example.com' });
    await assertFails(setDoc(doc(context.firestore(), 'menu_items/m1'), {
      id: 'm1',
      name: 'Burger',
      price: 10,
      category: 'Burgers'
    }));

    const adminContext = testEnv.authenticatedContext('admin_uid', { email: adminEmail, email_verified: true });
    await assertSucceeds(setDoc(doc(adminContext.firestore(), 'menu_items/m1'), {
       id: 'm1',
       name: 'Burger',
       price: 10,
       category: 'Burgers'
    }));
  });

  test('Loyalty - Owner Only Read', async () => {
    const context = testEnv.authenticatedContext(userUid, { email: 'user@example.com' });
    await assertSucceeds(getDoc(doc(context.firestore(), 'loyalty/' + userUid)));
    await assertFails(getDoc(doc(context.firestore(), 'loyalty/' + otherUid)));
  });
});
```
