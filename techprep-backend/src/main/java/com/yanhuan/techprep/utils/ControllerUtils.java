package com.yanhuan.techprep.utils;

import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.exception.BusinessException;
import com.yanhuan.techprep.exception.ThrowUtils;
import com.yanhuan.techprep.model.entity.User;
import com.yanhuan.techprep.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;

import javax.servlet.http.HttpServletRequest;
import java.io.Serializable;

/**
 * Controller utility class for common operations
 * Reduces code duplication without forcing inheritance
 */
@Slf4j
public class ControllerUtils {

    /**
     * Convert request DTO to entity using BeanUtils
     *
     * @param request     request DTO
     * @param entityClass entity class
     * @param <T>         entity type
     * @param <R>         request type
     * @return converted entity
     */
    public static <T, R> T convertToEntity(R request, Class<T> entityClass) {
        try {
            T entity = entityClass.getDeclaredConstructor().newInstance();
            BeanUtils.copyProperties(request, entity);
            return entity;
        } catch (Exception e) {
            log.error("Failed to convert request to entity: {}", entityClass.getSimpleName(), e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Object conversion failed");
        }
    }

    /**
     * Check if user has permission to access/modify entity
     * Permission granted if user is owner or admin
     *
     * @param entityUserId user ID from entity
     * @param currentUser  current logged in user
     * @param userService  user service for admin check
     * @param request      HTTP request
     * @return true if user has permission
     */
    public static boolean hasPermission(Long entityUserId, User currentUser, UserService userService, HttpServletRequest request) {
        if (entityUserId != null && entityUserId.equals(currentUser.getId())) {
            return true;
        }
        return userService.isAdmin(request);
    }

    /**
     * Check if entity exists by ID
     *
     * @param id      entity ID
     * @param service service to query entity
     * @param <T>     entity type
     * @param <S>     service type
     * @return the entity if exists
     * @throws BusinessException if entity not found
     */
    public static <T, S> T requireEntityExists(Long id, S service) {
        try {
            // Use reflection to call getById method
            Object entity = service.getClass().getMethod("getById", Serializable.class).invoke(service, id);
            if (entity == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND_ERROR);
            }
            return (T) entity;
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to check entity existence", e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Failed to check entity existence");
        }
    }

    /**
     * Validate operation result and throw exception if failed
     *
     * @param result operation result
     */
    public static void validateOperationResult(boolean result) {
        ThrowUtils.throwIf(!result, ErrorCode.OPERATION_ERROR);
    }

    /**
     * Validate request parameters for common patterns
     *
     * @param request request object
     * @param requireId whether ID is required
     */
    public static void validateRequest(Object request, boolean requireId) {
        ThrowUtils.throwIf(request == null, ErrorCode.PARAMS_ERROR);

        if (requireId) {
            try {
                Object id = request.getClass().getMethod("getId").invoke(request);
                if (id == null || (id instanceof Long && (Long) id <= 0)) {
                    throw new BusinessException(ErrorCode.PARAMS_ERROR);
                }
            } catch (BusinessException e) {
                throw e;
            } catch (Exception e) {
                throw new BusinessException(ErrorCode.PARAMS_ERROR, "Invalid request ID");
            }
        }
    }

    /**
     * Common validation for delete request
     *
     * @param deleteRequest delete request
     */
    public static void validateDeleteRequest(Object deleteRequest) {
        if (deleteRequest == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }

        try {
            Object id = deleteRequest.getClass().getMethod("getId").invoke(deleteRequest);
            if (id == null || (id instanceof Long && (Long) id <= 0)) {
                throw new BusinessException(ErrorCode.PARAMS_ERROR);
            }
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR, "Invalid delete request");
        }
    }
}