/* Render the generated student artwork gallery manifest. */
(() => {
  'use strict';

  const gallery = document.getElementById('art-gallery');
  if (!gallery) return;

  fetch('gallery.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Gallery manifest unavailable');
      return response.json();
    })
    .then(images => {
      if (!Array.isArray(images)) throw new Error('Invalid gallery manifest');
      gallery.replaceChildren();

      if (images.length === 0) {
        gallery.textContent = 'Artwork will appear here when images are added.';
        return;
      }

      for (const image of images) {
        if (!/^[^/\\]+\.(png|jpe?g|webp|gif|avif)$/i.test(image.file)) continue;

        const figure = document.createElement('figure');
        figure.className = 'card';

        const link = document.createElement('a');
        link.href = encodeURIComponent(image.file);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', `Open full-size image: ${image.title}`);

        const thumbnail = document.createElement('img');
        thumbnail.src = encodeURIComponent(image.file);
        thumbnail.alt = image.description || image.title;
        thumbnail.loading = 'lazy';
        thumbnail.decoding = 'async';
        link.append(thumbnail);

        const caption = document.createElement('figcaption');
        const title = document.createElement('strong');
        title.textContent = image.title;
        caption.append(title);

        if (image.credit) {
          const credit = document.createElement('span');
          credit.textContent = image.credit;
          caption.append(credit);
        }

        if (image.description) {
          const description = document.createElement('span');
          description.textContent = image.description;
          caption.append(description);
        }

        figure.append(link, caption);
        gallery.append(figure);
      }
    })
    .catch(error => {
      gallery.textContent = 'Gallery unavailable. Check the gallery build step.';
      console.error(error);
    });
})();
