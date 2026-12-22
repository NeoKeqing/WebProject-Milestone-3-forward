DROP TABLE IF EXISTS Game;
DROP TABLE IF EXISTS League;
DROP TABLE IF EXISTS User;
DROP TABLE IF EXISTS Prediction;


-- schema.sql defines the structure of the database, including the tables and their relationships. It also includes some initial data to populate the tables.--

CREATE TABLE League (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE User (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
);

CREATE TABLE Game (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team1 TEXT NOT NULL,
    team2 TEXT NOT NULL,
    isOpen INTEGER NOT NULL DEFAULT 1
        CHECK (isOpen IN (0, 1)),
    league_id INTEGER NOT NULL,
    user_id INTEGER,
    FOREIGN KEY (league_id) REFERENCES League(id),
    FOREIGN KEY (user_id) REFERENCES User(id)
);

INSERT INTO League (name) VALUES
    ('NFL'),
    ('NBA'),
    ('NHL');

INSERT INTO Game (team1, team2, isOpen, league_id) VALUES
    ('Patriots', 'Bills', 1, 1),
    ('Patriots', 'Steelers', 0, 1),
    ('Lakers', 'Celtics', 0, 2),
    ('Dolphins', 'Bills', 1, 1),
    ('Knicks', 'Bulls', 1, 2),
    ('Bruins', 'Devils', 1, 3);

CREATE TABLE Prediction (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    game_id INTEGER NOT NULL,

    choice TEXT NOT NULL CHECK (
        choice IN (
            'team1_close',
            'team1_comfortable',
            'team2_close',
            'team2_comfortable'
        )
    ),

    FOREIGN KEY (user_id) REFERENCES User(id),
    FOREIGN KEY (game_id) REFERENCES Game(id),

    UNIQUE (user_id, game_id)
);