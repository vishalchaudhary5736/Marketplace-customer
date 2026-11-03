export type FileMeta = {
  fileId: string;
  fileName: string;
  contentType: string;
  fileSize: number;
};
export type PresignedUrlPayload = {
  files: FileMeta[];
  folder: string;
};

export type PresignedUrlResponse = {
  success: boolean;
  message: string;
  data: { uploadUrls: { fileId: string; key: string; uploadUrl: string }[] };
};

export type updateProfilePayload = {
  firstName: string;
  lastName?: string;
  dob: string | null;
  gender: string;
  avatarUrl: string | null;
};
