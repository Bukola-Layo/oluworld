export const clientGalleryAccessFields = `
  _id,
  title,
  "slug": slug.current,
  status,
  expiryDate,
  accessCode
`;

export const clientGalleryFields = `
  _id,
  clientName,
  title,
  "slug": slug.current,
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
  images[]{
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
  },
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
