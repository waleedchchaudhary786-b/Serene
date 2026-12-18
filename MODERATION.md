# Serene community moderation playbook

This is how Serene's forum is kept safe. It follows the #chatsafe guidelines (Orygen) and the
National Suicide Prevention Alliance guidance on managing suicidal content online.

## How posts flow

| What is posted | What happens automatically | What a moderator does |
|---|---|---|
| An ordinary post or reply | Saved with status `pending`. Only the author sees it, with a "waiting for a moderator" badge. | Read it. Publish it (`status = 'published'`), or remove it (`'removed'`) if it breaks the rules. |
| A post with crisis language (from `crisis_terms`) | The author is shown help first: "Talk to someone now", the I'm not safe page, or change their words. If they still choose to post, it is saved as `held`, which only they and moderators can see. | Read it **the same day**. Reply in the thread with warmth and helplines (template below). Never publish it. |
| A post with banned terms (from `banned_terms`, such as methods or doses) | Refused by the database. The author is asked to say it another way. | Nothing. Add new terms to `banned_terms` when you see a pattern. |
| An author edits a published post | It goes back to `pending` until a moderator looks again. | Re-read and publish. |
| Someone reports a post | A row is added to `forum_reports`. | Check within 24 hours. Remove if needed. |

Pre-moderation can be turned off once there is a trusted moderator team and steady traffic:

```sql
update forum_config set premoderate = false where id = 1;
```

Crisis holds and banned terms stay on either way.

## Staff: the owner and moderators

Staff use the **staff room** at `/staff` on the live site (it is not linked anywhere). They type their email,
open the sign-in link Serene emails them, and see:

- **Waiting**: new posts and replies. Publish or remove each one.
- **Held**: posts with crisis language. Never publish. Copy the care reply, answer in the thread the same day.
- **Reports**: what visitors flagged. Remove the post, or keep it and clear the report.
- **Wall**: notes on the "What helped" and check-in walls, which appear straight away. Remove any that break the rules.
- **Updates** (owners only): post a short "What's new" note. Visitors see the newest one under the navbar until they close it. Hide or delete it any time.
- **Settings** (owners only): turn pre-moderation on or off, and add or remove staff.

| Role | Can do |
|---|---|
| Main admin (one person) | Everything owners can, and is the only one who adds, changes or removes owners. Cannot be removed or demoted from the site. |
| Owner | Moderation, posting updates, adding and removing moderators, forum settings, the helplines table |
| Moderator | Moderation only: the queue, held posts, reports and the wall |

The main admin is set from the Supabase SQL editor only:

```sql
update staff_emails set main = false where main;
update staff_emails set main = true, role = 'owner' where email = 'someone@example.com';
```

Who is staff lives only in the `staff_emails` table, never in the code, so no address is published.
The owner adds people from the staff room, or from the SQL editor:

```sql
insert into staff_emails (email, role) values ('someone@example.com', 'moderator')
on conflict (email) do update set role = excluded.role;
```

A role applies as soon as the address is on the list, whether that person has signed in yet or not,
and is taken away the moment the address is removed.

## Publishing from the Supabase dashboard

```sql
-- the queue, oldest first
select id, space, title, body, status, created_at from forum_threads where status in ('pending','held') order by created_at;
select id, thread_id, body, status, created_at from forum_replies where status in ('pending','held') order by created_at;

-- publish or remove
update forum_threads set status = 'published' where id = '<id>';
update forum_replies set status = 'removed' where id = '<id>';
```

## Replying to a held (crisis) post

Keep it short, warm and human. Don't debate, don't diagnose, don't promise to be available.

> Thank you for trusting us with this. It sounds like you're in a lot of pain right now, and you deserve
> support from a real person. If you might act on these thoughts, please call 1122 or go to the nearest
> emergency department. You can also talk to Rozan (0800-22444, weekdays) or Taskeen (0316-8275336,
> Monday to Saturday). The "I'm not safe" page on Serene has everything in one place. We're glad you're here.

## The rules we hold posts to

- **No methods or detail about self-harm or suicide.** Not even in past tense, not even "what not to do".
- **No medication doses or advice to start or stop medicines.**
- **No graphic descriptions** of harm, injury, abuse or eating behaviours.
- **No identifying details** about anyone: full names, schools, addresses, numbers.
- **Experiences are welcome; instructions are not.** "I got through it by calling someone" is fine.
- **Content warnings** are added automatically for heavy topics. Authors can turn one on themselves.

## Looking after moderators

Reading painful posts is heavy. Take breaks, share the load, and talk to someone yourself when it
builds up. No moderator should be the only person on shift for a crisis post.

## Sources

- Orygen, #chatsafe guidelines for young people talking about suicide online.
- National Suicide Prevention Alliance (UK), Managing suicidal content online.
- Evaluation of a pre-moderated youth mental health forum (Kooth), PMC 2022.
