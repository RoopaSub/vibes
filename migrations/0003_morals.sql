-- One line shown at the end of a story.
ALTER TABLE posts ADD COLUMN moral TEXT NOT NULL DEFAULT '';
UPDATE posts SET moral = 'Leave a little room, and something new can come in.' WHERE slug = 'the-full-cup';
UPDATE posts SET moral = 'Put down what is already over.' WHERE slug = 'two-monks-and-a-river';
UPDATE posts SET moral = 'Stay calm, and the truth will find its own time.' WHERE slug = 'is-that-so';
UPDATE posts SET moral = 'Everything happens for our own good.' WHERE slug = 'the-farmers-horse';