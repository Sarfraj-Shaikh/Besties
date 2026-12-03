export interface AllPostsInterface {
    _id: string;
    user: {
        fullname: string;
        number: string;
        mobile: string;
        profileImg: string;
        createdAt: string | Date;
        updatedAt: string | Date;
    };
    content: {
        image: string;
        message: string;
    };
    likes: number;
    dislikes: number;
    comments: number;
    createdAt: string | Date;
    updatedAt: string | Date;
}