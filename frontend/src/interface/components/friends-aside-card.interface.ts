export interface SuggestionCardProps {
    _id: string;
    profileImg: string | null;
    fullname: string;
    email: string;
    mobile: string;
    createdAt: string;
    updatedAt: string;
};

export interface RequestCardProps {
    id: string;
    user: {
        _id: string
        fullname: string;
        profileImg: string;
    };
};

export interface OnlinePeoplesCardProps {
    id: string;
    user: {
        _id: string
        fullname: string;
        profileImg: string;
    };
};