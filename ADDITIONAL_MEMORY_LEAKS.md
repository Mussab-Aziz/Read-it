# Additional Memory Leak Issues - Detailed Analysis

## 🔴 CRITICAL Issues Found

### 1. **EPub Parser - Event Listeners Never Cleaned Up** 
**Files:** [src/shared/services/epubParser.ts](src/shared/services/epubParser.ts)

**Issue:** Each function creates a new EPub instance with event listeners but never removes them:
- `extractChapters()` - Line 88: `epub.on('end', ...)` and `epub.on('error', ...)`
- `getChapterContent()` - Line 189: Multiple event listeners
- `getEpubMetadata()` - Line 285: Event listeners attached

**Problem:** 
```typescript
const epub = new EPub(fullPath);
epub.on('end', () => { ... });  // ❌ Never removed
epub.on('error', () => { ... }); // ❌ Never removed
epub.parse();  // EPub object never explicitly closed
```

If multiple concurrent requests hit these endpoints, EPub instances accumulate in memory without cleanup.

**Impact:** High memory growth with concurrent book processing

---

### 2. **setInterval Without clearInterval on Shutdown**
**File:** [src/shared/database/config.ts](src/shared/database/config.ts) Line 22

**Issue:**
```typescript
setInterval(() => {
  console.log(`📊 Database Pool - Idle: ${pool.idleCount}, Waiting: ${pool.waitingCount}`);
}, 60000); // ❌ Never cleared on exit
```

The interval ID is not stored, so it can't be cleared during shutdown.

---

### 3. **Large Uncontrolled JSON.stringify Operations**
**Patterns found in multiple files:**
- [src/services/downloadService.ts](src/services/downloadService.ts) - Line 157, 212, 238
- [src/services/savedBooksService.ts](src/services/savedBooksService.ts) - Line 49, 125, 173
- [src/services/authService.ts](src/services/authService.ts) - Line 97

**Issue:** Serializing large objects without size limits:
```typescript
// No size validation before stringify
await AsyncStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(largeArray));
// If this array grows unbounded, memory spike!
```

**Risk:** If saved books/downloads grow large, the JSON.stringify could consume significant memory.

---

### 4. **No Query Result Pagination Limits**
**Pattern found throughout repositories:**

Example from various places - direct queries without LIMIT:
```typescript
// Missing LIMIT clause on paginated endpoints
const result = await pool.query(
  `SELECT * FROM some_large_table WHERE user_id = $1`,
  [userId]
);
```

If a user has 1000+ items, all are loaded into memory at once.

---

### 5. **Stream/Download Not Properly Closed on Error**
**File:** [src/modules/audiobooks/interface/controllers/AudiobookController.ts](src/modules/audiobooks/interface/controllers/AudiobookController.ts)

The file stream may not complete/close properly on errors, leaving file handles open.

---

## 🟡 MEDIUM Priority Issues

### 6. **Concurrent Request Accumulation**
If `/api/books/{id}/chapters` endpoint is called multiple times rapidly:
- Multiple EPub instances created
- Each has its own event listeners
- None are garbage collected until process ends

### 7. **Socket Timeout Set to 10 Minutes**
[src/index.ts](src/index.ts) Line 94:
```typescript
socket.setTimeout(600000); // 10 minutes
```

Long-held connections could accumulate, especially for streaming requests.

---

## Summary Table

| Issue | Severity | Impact | Files |
|-------|----------|--------|-------|
| EPub listeners never removed | 🔴 CRITICAL | Memory grows with each book read | epubParser.ts |
| setInterval without cleanup | 🔴 CRITICAL | Timer runs forever | database/config.ts |
| Uncontrolled JSON.stringify | 🟡 MEDIUM | Spikes with large data | Multiple |
| Missing LIMIT in queries | 🟡 MEDIUM | Large result sets in memory | Multiple repos |
| Stream not closed on error | 🟡 MEDIUM | File handles leak | AudiobookController.ts |
| Long socket timeouts | 🟡 MEDIUM | Connections hold memory | index.ts |

