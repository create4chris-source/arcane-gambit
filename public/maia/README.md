# Maia

Networks of the Maia chess project, unmodified apart from the file name (`maia-1100.pb.gz` is
`maia-1100.bin` here, so that web servers do not unpack it on the way). Copyright the Maia team,
licensed under the GNU GPL v3. The full licence is in `Copying.txt`.

- Source: https://github.com/CSSLab/maia-chess
- Paper: McIlroy-Young, Sen, Kleinberg, Anderson, "Aligning Superhuman AI with Human Behavior", KDD 2020

They were trained on games between people on Lichess, so they play the moves people play. The number
is the rating of those people. Arcane Gambit loads a network as a data file when its bot is chosen
and runs it with its own code (`src/chess/maia`). The GPL covers the files in this folder; the rest
of the repository is MIT.
