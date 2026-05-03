# Arham Chat — Intern Assessment

A real-time chat application built with **React + Vite**, **Capacitor** (Android), and **Supabase** (Auth, Database, Realtime).

---

## Features

- **Login** — Email + password via Supabase Auth with error feedback
- **Chat List** — All conversations the logged-in user is part of, with other person's name, last message preview, and timestamp
- **Chat** — Real-time messaging (Supabase Realtime), sent messages on right, received on left, keyboard submit support
- **Logout** — Available from the Chat List header
- Fully functional as a **web app** and **Android APK** via Capacitor

---

## Supabase Setup

### 1. Create a Supabase Project

Go to [supabase.com](https://supabase.com) → New Project. Note your **Project URL** and **anon/public API key**.

### 2. Create Tables

Run the following SQL in your Supabase SQL editor (**SQL Editor → New Query**):

```sql
-- Conversations
create table conversations (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now()
);

-- Conversation participants
create table conversation_participants (
  conversation_id uuid references conversations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  primary key (conversation_id, user_id)
);

-- Messages
create table messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references conversations(id) on delete cascade,
  sender_id uuid references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

-- Profiles (for displaying user names)
create table profiles (
  id uuid references auth.users(id) primary key,
  full_name text,
  email text
);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
```

### 3. Enable Realtime

In Supabase dashboard: **Database → Replication → Supabase Realtime**  
Enable replication for the **messages** table.

### 4. Add Row Level Security Policies

Because the app reads data as the signed-in user, you must allow each user to read only their own conversations, messages, and profile row.

Run this in the Supabase SQL editor:

```sql
alter table conversations enable row level security;
alter table conversation_participants enable row level security;
alter table messages enable row level security;
alter table profiles enable row level security;

create policy "read own conversation participants"
on conversation_participants
for select
using (auth.uid() = user_id);

create policy "read messages in own conversations"
on messages
for select
using (
  exists (
    select 1
    from conversation_participants cp
    where cp.conversation_id = messages.conversation_id
      and cp.user_id = auth.uid()
  )
);

create policy "read own profile"
on profiles
for select
using (auth.uid() = id);

create policy "read conversations in own threads"
on conversations
for select
using (
  exists (
    select 1
    from conversation_participants cp
    where cp.conversation_id = conversations.id
      and cp.user_id = auth.uid()
  )
);
```

### 5. Create Test Users & Seed Data

In **Authentication → Users**, invite/create at least 2 users.

Then seed a conversation between them (replace UUIDs with real user IDs that match the users who are actually signed in):

```sql
-- Insert a conversation
insert into conversations (id) values ('00000000-0000-0000-0000-000000000001');

-- Add participants (replace with real user IDs)
insert into conversation_participants (conversation_id, user_id) values
  ('00000000-0000-0000-0000-000000000001', 'USER_A_UUID'),
  ('00000000-0000-0000-0000-000000000001', 'USER_B_UUID');
```

---

## Running Locally

### Prerequisites

- Node.js 18+
- npm 9+

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/your-username/arham-chat-app.git
cd arham-chat-app

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Edit .env and add your Supabase URL and anon key

# 4. Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Building the Android APK

### Prerequisites

- Android Studio installed
- Java 17+ (JDK)
- Android SDK

### Steps

```bash
# 1. Build the web app
npm run build

# 2. Add Android platform (first time only)
npm run cap:add:android

# 3. Sync web assets to Android
npm run cap:sync

# 4. Open in Android Studio
npm run cap:open
```

In Android Studio:
- Wait for Gradle sync to complete
- Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
- APK will be in `android/app/build/outputs/apk/debug/app-debug.apk`

---

## Project Structure

```
arham-chat-app/
├── src/
│   ├── components/
│   │   └── ProtectedRoute.jsx   # Auth guard for routes
│   ├── hooks/
│   │   └── useAuth.jsx          # Auth context + hook
│   ├── lib/
│   │   └── supabase.js          # Supabase client
│   ├── pages/
│   │   ├── Login.jsx / .css     # Login screen
│   │   ├── ChatList.jsx / .css  # Chat list screen
│   │   └── Chat.jsx / .css      # Chat screen with realtime
│   ├── App.jsx                  # Router setup
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles + CSS variables
├── capacitor.config.ts          # Capacitor config
├── vite.config.js               # Vite config
├── .env.example                 # Env template
└── README.md
```

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite |
| Mobile | Capacitor 6 (Android) |
| Auth | Supabase Auth |
| Database | Supabase (PostgreSQL) |
| Realtime | Supabase Realtime |
| Styling | Plain CSS with CSS variables |
| Fonts | Sora + JetBrains Mono |

---

*Submitted to: chirag.g@arhamfintech.ai*  
*Arham Fintech Pvt Ltd · Mumbai*
# ArhamSecure
