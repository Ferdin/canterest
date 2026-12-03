import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Board, BoardCreate } from "./types";
import type { RootState } from "../../app/store";

export const boardsApi = createApi({
    reducerPath: "boardsApi",
    baseQuery: fetchBaseQuery({
        baseUrl: "http://localhost:8000",
        prepareHeaders: (headers, { getState }) => {
            const token = (getState() as RootState).auth.token;
            if (token) headers.set("Authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: ["Board"],
    endpoints: (builder) => ({
        createBoard: builder.mutation<Board, BoardCreate>({
            query: (body) => ({
                url: "/boards",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Board"],
        }),
        getMyBoards: builder.query<Board[], void>({
            query: () => "/boards?mine=true",
            providesTags: ["Board"]
        }),
        getBoardsByUsername: builder.query<Board[], string>({
            query: (username) => `/boards?username=${username}`,
            providesTags: ["Board"],
        }),
        updateBoard: builder.mutation<
            Board,
            { id: Board["id"]; name?: string; description?: string | null; is_secret?: boolean }
        >({
            query: ({ id, ...patch }) => ({ url: `/boards/${id}`, method: "PATCH", body: patch }),
            invalidatesTags: ["Board"],
        }),

        deleteBoard: builder.mutation<void, Board["id"]>({
            query: (id) => ({ url: `/boards/${id}`, method: "DELETE" }),
            invalidatesTags: ["Board"],
        })
    }),
});

export const { 
    useCreateBoardMutation, 
    useGetMyBoardsQuery,
    useGetBoardsByUsernameQuery,
    useDeleteBoardMutation,
    useUpdateBoardMutation
} = boardsApi;