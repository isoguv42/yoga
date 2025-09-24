export const BUCKETS = {
  studioMedia: "studio-media",
  classMaterials: "class-materials",
  communityUploads: "community-uploads",
} as const;

export type BucketName = (typeof BUCKETS)[keyof typeof BUCKETS];

