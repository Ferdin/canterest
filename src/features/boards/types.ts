export interface Board {
    id: number;
    name: string;
    description: string | null;
    is_secret: boolean;
    owner_id: number;
    cover_image_url: string | null;
    cover_images: string[];
}

export interface BoardCreate {
    name: string;
    description?: string;
    is_secret?: boolean;
}