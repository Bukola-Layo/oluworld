export const clientGalleryAccessFields = `
  _id,
  title,
  "slug": slug.current,
  status,
  expiryDate,
  accessCode
`;

const imageFields = `
  _key,
  _type,
  alt,
  isDecorative,
  crop,
  hotspot,
  asset->{
    _id,
    url,
    path,
    mimeType,
    originalFilename,
    metadata { dimensions, lqip }
  }
`;

export const clientGalleryFields = `
  _id,
  clientName,
  title,
  "slug": slug.current,
  introduction,
  coverImage{
    ...,
    "alt": coalesce(alt, asset->altText, ""),
    asset->{
      _id,
      url,
      path,
      mimeType,
      metadata { dimensions, lqip }
    }
  },
  galleryCategories[]{
    _key,
    name,
    "slug": slug.current,
    description,
    coverImage{
      ...,
      "alt": coalesce(alt, asset->altText, ""),
      asset->{
        _id,
        url,
        path,
        mimeType,
        metadata { dimensions, lqip }
      }
    },
    images[]{${imageFields}}
  },
  images[]{${imageFields}},
  clientFavourites[]{ _key, gridId, imageKey, categoryKey, categoryName, selectedAt },
  eventDate,
  allowImageDownloads,
  allowZipDownloads,
  expiryDate,
  status
`;

export const clientGalleryByCodeQuery = /* groq */ `
  *[_type == "clientGallery" && accessCode == $code][0]{
    ${clientGalleryAccessFields}
  }
`;

export const clientGalleryBySlugQuery = /* groq */ `
  *[_type == "clientGallery" && slug.current == $slug && status == "published"][0]{
    ${clientGalleryFields}
  }
`;
