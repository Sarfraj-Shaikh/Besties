export interface SuggestionInterface {
    _id: string;
    profileImg: string | null;
    fullname: string;
    email: string;
    mobile: string;
    createdAt: string;
    updatedAt: string;
};

export interface RequestInterface {
    _id: string;
    user: {
        _id: string
        fullname: string;
        profileImg: string;
    };
    createdAt: string | Date;
    updatedAt: string | Date;
};

export interface OnlinePeopleInterface {
    _id: string;
    fullname: string;
    profileImg: string;
}