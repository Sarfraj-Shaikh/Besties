export interface FriendInterface {
    _id: string;
    friend: {
        _id: string,
        profileImg: string;
        fullname: string;
        email: string;
        mobile: string;
        createdAt: string | Date;
        updatedAt: string | Date;
    };
    createdAt: string | Date;
    updatedAt: string | Date;
}