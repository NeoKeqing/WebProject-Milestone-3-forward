DROP TABLE IF EXISTS Game;
DROP TABLE IF EXISTS League;

-- schema.sql defines the structure of the database, including the tables and their relationships. It also includes some initial data to populate the tables.--

CREATE TABLE League (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE Game (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team1 TEXT NOT NULL,
    team2 TEXT NOT NULL,
    isOpen INTEGER NOT NULL DEFAULT 1
        CHECK (isOpen IN (0, 1)), -- 0 = closed, 1 = open --
    league_id INTEGER NOT NULL,
    FOREIGN KEY (league_id) REFERENCES League(id)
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