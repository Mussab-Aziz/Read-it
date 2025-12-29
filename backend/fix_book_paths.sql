-- Update cover_image_url and manuscript_url to include full paths
UPDATE books 
SET 
    cover_image_url = '/uploads/covers/' || cover_image_url,
    manuscript_url = '/uploads/manuscripts/' || manuscript_url
WHERE 
    cover_image_url NOT LIKE '/uploads/%' 
    AND manuscript_url NOT LIKE '/uploads/%';
