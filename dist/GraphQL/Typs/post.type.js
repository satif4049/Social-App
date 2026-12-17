import { GraphQLID, GraphQLList, GraphQLObjectType, GraphQLString } from 'graphql';
export const postTyps = new GraphQLObjectType({
    name: "post",
    fields: {
        _id: { type: GraphQLID },
        images: { type: new GraphQLList(GraphQLString) },
        userId: { type: GraphQLID },
        tags: { type: new GraphQLList(GraphQLString) },
        visibility: { type: GraphQLString },
        hiddenBy: { type: new GraphQLList(GraphQLString) },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
        // __v: { type: GraphQLInt },
    },
});
