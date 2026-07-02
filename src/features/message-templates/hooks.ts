"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import {
  createMessageTemplate,
  deleteMessageTemplate,
  getMessageTemplate,
  listMessageTemplates,
  updateMessageTemplate,
} from "./api";
import type {
  CreateMessageTemplateInput,
  ListMessageTemplatesQuery,
  UpdateMessageTemplateInput,
} from "./types";

type MessageTemplatesQueryParams = Omit<
  Partial<ListMessageTemplatesQuery>,
  "businessId"
> & {
  businessId?: number | null;
};

export const useMessageTemplates = (
  query: MessageTemplatesQueryParams,
  enabled = true,
) =>
  useQuery({
    queryKey: queryKeys.messageTemplates.list(query),
    queryFn: () => listMessageTemplates(query as ListMessageTemplatesQuery),
    enabled: Boolean(query.businessId) && enabled,
  });

export const useMessageTemplate = (id?: number | null) =>
  useQuery({
    queryKey: id
      ? queryKeys.messageTemplates.detail(id)
      : ["message-template", { id }],
    queryFn: () => getMessageTemplate(id as number),
    enabled: Boolean(id),
  });

export const useCreateMessageTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["message-templates", "create"],
    mutationFn: (body: CreateMessageTemplateInput) =>
      createMessageTemplate(body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.messageTemplates.all,
      });
    },
  });
};

export const useUpdateMessageTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["message-templates", "update"],
    mutationFn: ({
      id,
      body,
    }: {
      id: number;
      body: UpdateMessageTemplateInput;
    }) => updateMessageTemplate(id, body),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.messageTemplates.all,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.messageTemplates.detail(variables.id),
      });
    },
  });
};

export const useDeleteMessageTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["message-templates", "delete"],
    mutationFn: (id: number) => deleteMessageTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.messageTemplates.all,
      });
    },
  });
};
