create table contact_messages
(
    id         int auto_increment
        primary key,
    name       varchar(80)                        not null,
    email      varchar(120)                       not null,
    subject    varchar(150)                       null,
    body       text                               not null,
    created_at datetime default CURRENT_TIMESTAMP not null
);

create table languages
(
    id   int auto_increment
        primary key,
    name varchar(40) not null,
    constraint uq_languages_name
        unique (name)
);

create table tags
(
    id   int auto_increment
        primary key,
    name varchar(40) not null,
    constraint uq_tags_name
        unique (name)
);

create table users
(
    id             int auto_increment
        primary key,
    username       varchar(40)                                                                            not null,
    email          varchar(120)                                                                           not null,
    password_hash  varchar(255)                                                                           not null,
    name           varchar(80)                                                                            not null,
    role           enum ('admin', 'director', 'producer', 'actor', 'spectator') default 'spectator'       not null,
    blocked        tinyint(1)                                                   default 0                 not null,
    avatar_url     varchar(500)                                                                           null,
    created_at     datetime                                                     default CURRENT_TIMESTAMP not null,
    profile_layout varchar(500)                                                                           null,
    constraint uq_users_email
        unique (email),
    constraint uq_users_username
        unique (username)
);

create table actor_languages
(
    actor_id    int not null,
    language_id int not null,
    primary key (actor_id, language_id),
    constraint actor_languages_ibfk_1
        foreign key (actor_id) references users (id)
            on delete cascade,
    constraint actor_languages_ibfk_2
        foreign key (language_id) references languages (id)
            on delete cascade
);

create index language_id
    on actor_languages (language_id);

create table actor_profiles
(
    user_id      int                                                        not null
        primary key,
    birth_date   date                                                       null,
    gender       enum ('female', 'male', 'other')                           null,
    height_cm    int                                                        null,
    weight_kg    int                                                        null,
    eye_color    varchar(20)                                                null,
    hair_color   varchar(20)                                                null,
    city         varchar(80)                                                null,
    education    varchar(200)                                               null,
    awards       text                                                       null,
    bio          text                                                       null,
    cv_url       varchar(500)                                               null,
    availability enum ('available', 'on_set', 'booked') default 'available' not null,
    constraint actor_profiles_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create index idx_actor_availability
    on actor_profiles (availability);

create index idx_actor_city
    on actor_profiles (city);

create index idx_actor_gender
    on actor_profiles (gender);

create table conversations
(
    id          int auto_increment
        primary key,
    user_one_id int                                not null,
    user_two_id int                                not null,
    created_at  datetime default CURRENT_TIMESTAMP not null,
    constraint uq_conversation_pair
        unique (user_one_id, user_two_id),
    constraint conversations_ibfk_1
        foreign key (user_one_id) references users (id)
            on delete cascade,
    constraint conversations_ibfk_2
        foreign key (user_two_id) references users (id)
            on delete cascade
);

create index idx_conversation_user_two
    on conversations (user_two_id);

create table credits
(
    id         int auto_increment
        primary key,
    actor_id   int          not null,
    title      varchar(150) not null,
    year       int          null,
    role_name  varchar(120) null,
    poster_url varchar(500) null,
    constraint credits_ibfk_1
        foreign key (actor_id) references users (id)
            on delete cascade
);

create index actor_id
    on credits (actor_id);

create table films
(
    id               int auto_increment
        primary key,
    title            varchar(150)                                                                           not null,
    year             int                                                                                    null,
    description      text                                                                                   null,
    poster_url       varchar(500)                                                                           null,
    trailer_url      varchar(500)                                                                           null,
    stage            enum ('coming_soon', 'casting', 'in_production', 'released') default 'released'        not null,
    casting_deadline date                                                                                   null,
    producer_id      int                                                                                    null,
    published        tinyint(1)                                                   default 1                 not null,
    created_at       datetime                                                     default CURRENT_TIMESTAMP not null,
    constraint films_ibfk_1
        foreign key (producer_id) references users (id)
            on delete set null
);

create table film_cast
(
    film_id   int          not null,
    actor_id  int          not null,
    role_name varchar(120) null,
    primary key (film_id, actor_id),
    constraint film_cast_ibfk_1
        foreign key (film_id) references films (id)
            on delete cascade,
    constraint film_cast_ibfk_2
        foreign key (actor_id) references users (id)
            on delete cascade
);

create index actor_id
    on film_cast (actor_id);

create index idx_films_published_year
    on films (published, year);

create index idx_films_stage
    on films (stage, casting_deadline);

create index producer_id
    on films (producer_id);

create table jobs
(
    id               int auto_increment
        primary key,
    created_by       int                                                                        not null,
    title            varchar(150)                                                               not null,
    production_type  enum ('film', 'series', 'theatre', 'commercial') default 'film'            not null,
    description      text                                                                       not null,
    role_description text                                                                       null,
    wanted_gender    enum ('female', 'male', 'any')                   default 'any'             not null,
    wanted_age_min   int                                                                        null,
    wanted_age_max   int                                                                        null,
    city             varchar(80)                                                                null,
    deadline         date                                                                       null,
    status           enum ('open', 'closed')                          default 'open'            not null,
    created_at       datetime                                         default CURRENT_TIMESTAMP not null,
    constraint jobs_ibfk_1
        foreign key (created_by) references users (id)
            on delete cascade
);

create table bookings
(
    id         int auto_increment
        primary key,
    actor_id   int  not null,
    booked_by  int  null,
    job_id     int  null,
    start_date date null,
    end_date   date null,
    constraint bookings_ibfk_1
        foreign key (actor_id) references users (id)
            on delete cascade,
    constraint bookings_ibfk_2
        foreign key (booked_by) references users (id)
            on delete set null,
    constraint bookings_ibfk_3
        foreign key (job_id) references jobs (id)
            on delete set null
);

create index actor_id
    on bookings (actor_id);

create index booked_by
    on bookings (booked_by);

create index job_id
    on bookings (job_id);

create index created_by
    on jobs (created_by);

create table messages
(
    id              int auto_increment
        primary key,
    conversation_id int                                                                               not null,
    sender_id       int                                                                               not null,
    recipient_id    int                                                                               not null,
    job_id          int                                                                               null,
    film_id         int                                                                               null,
    type            enum ('message', 'invitation', 'application', 'notice') default 'message'         not null,
    subject         varchar(150)                                                                      null,
    body            text                                                                              null,
    status          enum ('pending', 'accepted', 'declined')                                          null,
    read_at         datetime                                                                          null,
    created_at      datetime                                                default CURRENT_TIMESTAMP not null,
    constraint uq_messages_film_request
        unique (sender_id, film_id, type),
    constraint uq_messages_request
        unique (sender_id, recipient_id, job_id, type),
    constraint messages_ibfk_1
        foreign key (conversation_id) references conversations (id)
            on delete cascade,
    constraint messages_ibfk_2
        foreign key (sender_id) references users (id)
            on delete cascade,
    constraint messages_ibfk_3
        foreign key (recipient_id) references users (id)
            on delete cascade,
    constraint messages_ibfk_4
        foreign key (job_id) references jobs (id)
            on delete set null,
    constraint messages_ibfk_5
        foreign key (film_id) references films (id)
            on delete set null
);

create index film_id
    on messages (film_id);

create index idx_messages_conversation
    on messages (conversation_id, created_at);

create index idx_messages_type_status
    on messages (recipient_id, type, status);

create index idx_messages_unread
    on messages (recipient_id, read_at);

create index job_id
    on messages (job_id);

create table news
(
    id         int auto_increment
        primary key,
    author_id  int                                                    null,
    title      varchar(150)                                           not null,
    excerpt    varchar(300)                                           not null,
    body       text                                                   not null,
    image_url  varchar(500)                                           null,
    category   enum ('breaking', 'current') default 'current'         not null,
    created_at datetime                     default CURRENT_TIMESTAMP not null,
    constraint news_ibfk_1
        foreign key (author_id) references users (id)
            on delete set null
);

create index author_id
    on news (author_id);

create index idx_news_category_date
    on news (category, created_at);

create table password_reset_tokens
(
    id         int auto_increment
        primary key,
    user_id    int                                not null,
    token_hash char(64)                           not null,
    expires_at datetime                           not null,
    used_at    datetime                           null,
    created_at datetime default CURRENT_TIMESTAMP not null,
    constraint uq_reset_token_hash
        unique (token_hash),
    constraint password_reset_tokens_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create index user_id
    on password_reset_tokens (user_id);

create table profile_sections
(
    id         int auto_increment
        primary key,
    user_id    int                                not null,
    type       enum ('text', 'list', 'gallery')   not null,
    title      varchar(80)                        not null,
    body       text                               null,
    created_at datetime default CURRENT_TIMESTAMP not null,
    constraint profile_sections_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create table media
(
    id         int auto_increment
        primary key,
    user_id    int                                                        not null,
    section_id int                                                        null,
    type       enum ('photo', 'video')          default 'photo'           not null,
    url        varchar(500)                                               not null,
    size       enum ('narrow', 'wide', 'large') default 'narrow'          not null,
    sort_order int                              default 0                 not null,
    caption    varchar(300)                                               null,
    created_at datetime                         default CURRENT_TIMESTAMP not null,
    constraint fk_media_section
        foreign key (section_id) references profile_sections (id)
            on delete cascade,
    constraint media_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create index idx_media_user_sort
    on media (user_id, sort_order);

create index idx_profile_sections_user
    on profile_sections (user_id);

create table recommendations
(
    id        int auto_increment
        primary key,
    user_id   int                           not null,
    item_type enum ('actor', 'job', 'news') not null,
    item_id   int                           not null,
    score     int default 0                 not null,
    constraint uq_recommendation
        unique (user_id, item_type, item_id),
    constraint recommendations_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create index idx_recommendations_user_score
    on recommendations (user_id, score);

create table sessions
(
    id         varchar(100) not null
        primary key,
    user_id    int          not null,
    expires_at datetime     not null,
    constraint sessions_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create index idx_sessions_expires
    on sessions (expires_at);

create index user_id
    on sessions (user_id);

create table user_activity
(
    id         int auto_increment
        primary key,
    user_id    int                                       not null,
    action     enum ('search', 'view_actor', 'view_job') not null,
    detail     varchar(255)                              null,
    target_id  int                                       null,
    created_at datetime default CURRENT_TIMESTAMP        not null,
    constraint user_activity_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create index idx_activity_user_date
    on user_activity (user_id, created_at);

create table user_clusters
(
    user_id     int                                not null
        primary key,
    cluster_id  int                                not null,
    computed_at datetime default CURRENT_TIMESTAMP not null,
    constraint user_clusters_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade
);

create index idx_users_role
    on users (role);

create table video_comments
(
    id         int auto_increment
        primary key,
    media_id   int                                not null,
    user_id    int                                not null,
    body       varchar(300)                       not null,
    created_at datetime default CURRENT_TIMESTAMP not null,
    constraint video_comments_ibfk_1
        foreign key (media_id) references media (id)
            on delete cascade,
    constraint video_comments_ibfk_2
        foreign key (user_id) references users (id)
            on delete cascade
);

create index idx_video_comments
    on video_comments (media_id, created_at);

create index user_id
    on video_comments (user_id);

create table video_events
(
    id         int auto_increment
        primary key,
    user_id    int                                       not null,
    media_id   int                                       not null,
    event      enum ('view', 'watch', 'like', 'comment') not null,
    watch_pct  decimal(4, 3)                             null,
    created_at datetime default CURRENT_TIMESTAMP        not null,
    constraint video_events_ibfk_1
        foreign key (user_id) references users (id)
            on delete cascade,
    constraint video_events_ibfk_2
        foreign key (media_id) references media (id)
            on delete cascade
);

create index idx_events_media
    on video_events (media_id);

create index idx_events_user
    on video_events (user_id, created_at);

create table video_likes
(
    media_id   int                                not null,
    user_id    int                                not null,
    created_at datetime default CURRENT_TIMESTAMP not null,
    primary key (media_id, user_id),
    constraint video_likes_ibfk_1
        foreign key (media_id) references media (id)
            on delete cascade,
    constraint video_likes_ibfk_2
        foreign key (user_id) references users (id)
            on delete cascade
);

create index user_id
    on video_likes (user_id);

create table video_tags
(
    media_id int not null,
    tag_id   int not null,
    primary key (media_id, tag_id),
    constraint video_tags_ibfk_1
        foreign key (media_id) references media (id)
            on delete cascade,
    constraint video_tags_ibfk_2
        foreign key (tag_id) references tags (id)
            on delete cascade
);

create index tag_id
    on video_tags (tag_id);

