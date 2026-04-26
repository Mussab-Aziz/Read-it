# Shorts Ranking Algorithm

## Overview

The Read-it Shorts ranking algorithm determines the order in which quote shorts appear in a user's feed. It uses a **two-phase approach** inspired by Instagram:

1. **Discovery Phase** (cold-start) — New users with no interaction history see a randomized, diverse feed to explore content organically.
2. **Personalized Phase** — Once a user starts liking shorts, the algorithm learns their preferences and surfaces relevant content based on engagement, tag affinity, and library context.

---

## Two-Phase Feed Strategy

### Phase 1: Discovery Feed (Cold-Start Users)

**Trigger:** User has **zero likes** on any short.

When a new user opens the shorts feed for the first time, they have no interaction history. Instead of showing an empty or poorly ranked feed, the algorithm serves a **randomized discovery feed** with a mild popularity boost:

```
discovery_score = (0.3 × engagement_signal) + (0.7 × random())
```

Where:
```
engagement_signal = likes + (comments × 2) + (shares × 3)
```

**Why this works:**
- **70% randomness** ensures every short gets a fair chance of being seen, regardless of engagement
- **30% engagement signal** gives a slight nudge toward proven content, preventing completely random noise
- Users naturally start liking what appeals to them, building a preference profile
- Once the user likes their first short, the feed transitions to Phase 2

### Phase 2: Personalized Feed (Active Users)

**Trigger:** User has **at least one like** on any short.

```
final_score = (0.6 × base_score) + (0.2 × tag_affinity) + library_bonus + (0.2 × discovery_factor)
```

Where:

```
base_score = (W_like × likes_count) + (W_comment × comments_count) + (W_share × shares_count) − time_penalty
```

```
tag_affinity = 0.5 × matching_tag_count
```

```
library_bonus = 2.0 if the short's book is in the user's library, else 0
```

```
discovery_factor = random() × 10
```

```
time_penalty = age_in_hours / DECAY_HOURS
```

---

## Weight Constants

| Constant | Value | Rationale |
|----------|-------|-----------|
| `W_like` | **1.0** | Basic engagement signal – easy to perform, low friction |
| `W_comment` | **2.0** | Stronger signal – requires thought and effort to write |
| `W_share` | **3.0** | Highest signal – user actively distributes content to others |
| `DECAY_HOURS` | **72** | Score loses ~1 point every 72 hours to favour fresh content |
| `TAG_BONUS` | **0.5** | Per matching tag between the short and the viewer's interests |
| `LIBRARY_BONUS` | **2.0** | Boost when the short's book is in the viewer's library |
| `DISCOVERY_WEIGHT` | **0.2** | Random factor keeps feed fresh and prevents filter bubbles |

---

## Components Explained

### 1. Engagement Score

The engagement score is a weighted sum of all interactions on a short:

```
engagement = (1.0 × likes) + (2.0 × comments) + (3.0 × shares)
```

**Why different weights?**
- **Likes** (×1.0): Low-effort, high-frequency action. Indicates casual appreciation.
- **Comments** (×2.0): Medium-effort. The user took time to articulate a thought, indicating deeper engagement.
- **Shares** (×3.0): Highest-effort. The user found the content valuable enough to redistribute, signalling strong endorsement.

### 2. Time Decay

Content freshness is enforced through a linear time decay:

```
time_penalty = hours_since_creation / 72
```

| Age of Short | Penalty |
|-------------|---------|
| 1 hour | −0.014 |
| 24 hours | −0.33 |
| 3 days (72h) | −1.0 |
| 7 days (168h) | −2.33 |
| 30 days (720h) | −10.0 |

This means:
- A short with 10 likes (score = 10) will still rank well after 3 days (effective score ≈ 9)
- Viral shorts with many interactions persist in the feed longer
- Stale shorts with no engagement naturally fall off

### 3. Tag Affinity (Personalisation)

The tag affinity bonus personalises the feed for each viewer:

```
tag_affinity = 0.5 × count(matching_tags)
```

**How interest tags are determined:**
A viewer's "interest tags" are derived from tags on shorts the viewer has **liked**.

**Example:**
- A short has tags: `#wisdom`, `#strategy`, `#mindset`
- The viewer's interest tags include: `#wisdom`, `#mindset`, `#discipline`
- Matching tags: 2 (`#wisdom`, `#mindset`)
- Tag affinity bonus: `0.5 × 2 = 1.0`

This ensures users see more content aligned with their demonstrated interests.

### 4. Library Bonus

Shorts quoting books that the viewer **owns in their library** (purchased, free, or gifted) receive a flat bonus:

```
library_bonus = 2.0 if book is in user's library, else 0
```

**Why this matters:**
- Users who own a book are inherently more interested in quotes from it
- Encourages engagement with content from books the user has already committed to
- Creates a natural connection between the bookshelf and the shorts feed

### 5. Discovery Factor (Anti-Filter-Bubble)

Even for personalized feeds, 20% of the score comes from randomness:

```
discovery_factor = 0.2 × random() × 10
```

**Why this matters:**
- Prevents the feed from becoming a monotone echo chamber
- Surfaces fresh content from new authors, new tags, and fresh books
- Mirrors Instagram's approach of mixing exploration with personalisation
- Ensures new shorts have a fair chance of being discovered

---

## Complete Scoring Example

### Discovery Feed (Cold-Start User)

A new reader opens the feed for the first time (no likes yet).

A short has: 15 likes, 4 comments, 2 shares. Random value: 0.65

```
engagement_signal = 15 + (4 × 2) + (2 × 3) = 29
discovery_score = (0.3 × 29) + (0.7 × 0.65) = 8.7 + 0.455 = 9.155
```

Another short has: 2 likes, 0 comments, 0 shares. Random value: 0.92

```
engagement_signal = 2 + 0 + 0 = 2
discovery_score = (0.3 × 2) + (0.7 × 0.92) = 0.6 + 0.644 = 1.244
```

The popular short ranks higher but the randomness means the second short still has a chance — keeping the feed diverse.

### Personalized Feed (Active User)

Consider a short with:
- 15 likes, 4 comments, 2 shares
- Created 48 hours ago
- Tags: `#discipline`, `#warrior`, `#mindset`
- Viewer's interest tags include `#discipline` and `#mindset`
- The short's book IS in the viewer's library
- Random discovery value: 0.6

```
base_score = (1.0 × 15) + (2.0 × 4) + (3.0 × 2) − (48 / 72)
           = 15 + 8 + 6 − 0.67
           = 28.33

tag_affinity = 0.5 × 2 = 1.0

library_bonus = 2.0

discovery_factor = 0.2 × 0.6 × 10 = 1.2

final_score = (0.6 × 28.33) + (0.2 × 1.0) + 2.0 + 1.2
            = 17.0 + 0.2 + 2.0 + 1.2
            = 20.4
```

---

## Feed Ranking Rules

1. **Two-phase strategy**: Cold-start users get a discovery feed; users with likes get a personalized feed.
2. **Shorts are ordered by `final_score` descending**, then by `created_at` descending as a tiebreaker.
3. **The viewer's own shorts are excluded** from their feed (they can view them under "My Shorts").
4. **Only active shorts** (`is_active = true`) appear in the feed.
5. The `base_score` (without tag affinity or randomness) is **precomputed and stored** in the `ranking_score` column for efficiency. It is recalculated whenever a like, comment, or share occurs.
6. The `tag_affinity_bonus`, `library_bonus`, and `discovery_factor` are **computed at query time** since they depend on the specific viewer or are random.
7. **Library context matters**: Shorts from books the viewer owns rank higher in the personalized feed.
8. **20% randomness** is always present in both feed types, preventing stale or predictable ordering.
9. **Phase transition**: The feed automatically switches from discovery to personalized once the user likes their first short — no manual action needed.

---

## Score Update Triggers

The `ranking_score` column is recalculated when:

| Event | Action |
|-------|--------|
| Short receives a like | Recalculate score |
| Like is removed | Recalculate score |
| Comment is added | Recalculate score |
| Comment is deleted | Recalculate score |
| Share is recorded | Recalculate score |

A batch job (`recalculateAllRankingScores`) can also be run periodically (e.g., every hour via cron) to update time decay across all active shorts.

---

## Database Schema

```sql
-- Precomputed score stored on shorts table
ranking_score DOUBLE PRECISION DEFAULT 0

-- Tags for personalisation
CREATE TABLE short_tags (
    short_id UUID REFERENCES shorts(short_id),
    tag_name VARCHAR(50) NOT NULL
)

-- Interaction tables
CREATE TABLE short_likes   (short_id, user_id, created_at)
CREATE TABLE short_comments (short_id, user_id, comment_text, created_at)
CREATE TABLE short_shares   (short_id, user_id, created_at)

-- Library context (used for library_bonus in personalized feed)
CREATE TABLE user_library (user_id, book_id, acquired_at, acquisition_type)
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/shorts/feed?limit=10&offset=0` | Get personalised ranked feed |
| `POST` | `/api/shorts/create` | Create a new short |
| `GET` | `/api/shorts/my-shorts` | Get current user's shorts |
| `GET` | `/api/shorts/:shortId` | Get a single short |
| `DELETE` | `/api/shorts/:shortId` | Delete own short |
| `POST` | `/api/shorts/:shortId/like` | Like a short |
| `DELETE` | `/api/shorts/:shortId/like` | Unlike a short |
| `GET` | `/api/shorts/:shortId/comments` | Get comments |
| `POST` | `/api/shorts/:shortId/comments` | Add a comment |
| `DELETE` | `/api/shorts/comments/:commentId` | Delete own comment |
| `POST` | `/api/shorts/:shortId/share` | Record a share |

---

## Future Improvements

- **Collaborative filtering**: Recommend shorts liked by users with similar taste profiles.
- **Exponential decay**: Replace linear decay with exponential for sharper freshness bias.
- **Negative signals**: Factor in scroll-past / dismiss actions to downrank content.
- **Author reputation**: Boost shorts from users with consistently high engagement rates.
- **Diversity injection**: Ensure the feed doesn't become a monoculture of one tag or book.
- **Genre-based cold start**: Use the reader's selected genres (from `user_genres`) to inform the initial discovery feed.
- **Reading history weighting**: Boost shorts from books the user has spent the most time reading.
- **Gradual transition**: Instead of a binary switch at first like, gradually increase personalization weight as more likes accumulate.
