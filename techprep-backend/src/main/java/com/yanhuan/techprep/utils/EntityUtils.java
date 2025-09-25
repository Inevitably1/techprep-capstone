package com.yanhuan.techprep.utils;

import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.exception.BusinessException;
import lombok.extern.slf4j.Slf4j;

import java.lang.reflect.Method;

/**
 * Entity utility class for common reflection operations
 * Provides safe reflection methods for entity manipulation
 */
@Slf4j
public class EntityUtils {

    /**
     * Get entity ID using reflection
     *
     * @param entity entity object
     * @return entity ID
     * @throws BusinessException if reflection fails
     */
    public static Long getId(Object entity) {
        try {
            Method getIdMethod = entity.getClass().getMethod("getId");
            Object id = getIdMethod.invoke(entity);
            return (Long) id;
        } catch (Exception e) {
            log.error("Failed to get ID from entity: {}", entity.getClass().getSimpleName(), e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Failed to get entity ID");
        }
    }

    /**
     * Set entity user ID using reflection
     * If entity doesn't have setUserId method, operation is silently ignored
     *
     * @param entity entity object
     * @param userId user ID to set
     */
    public static void setUserId(Object entity, Long userId) {
        try {
            Method setUserIdMethod = entity.getClass().getMethod("setUserId", Long.class);
            setUserIdMethod.invoke(entity, userId);
        } catch (NoSuchMethodException e) {
            // Entity doesn't have setUserId method, which is acceptable
            log.debug("Entity {} doesn't have setUserId method", entity.getClass().getSimpleName());
        } catch (Exception e) {
            log.error("Failed to set userId for entity: {}", entity.getClass().getSimpleName(), e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Failed to set user ID");
        }
    }

    /**
     * Get entity user ID using reflection
     *
     * @param entity entity object
     * @return user ID or null if not found
     */
    public static Long getUserId(Object entity) {
        try {
            Method getUserIdMethod = entity.getClass().getMethod("getUserId");
            Object userId = getUserIdMethod.invoke(entity);
            return (Long) userId;
        } catch (NoSuchMethodException e) {
            // Entity doesn't have getUserId method, which is acceptable
            log.debug("Entity {} doesn't have getUserId method", entity.getClass().getSimpleName());
            return null;
        } catch (Exception e) {
            log.error("Failed to get userId from entity: {}", entity.getClass().getSimpleName(), e);
            return null;
        }
    }

    /**
     * Get ID from request object using reflection
     *
     * @param request request object
     * @return ID value
     * @throws BusinessException if reflection fails
     */
    public static Long getIdFromRequest(Object request) {
        try {
            Method getIdMethod = request.getClass().getMethod("getId");
            Object id = getIdMethod.invoke(request);
            return (Long) id;
        } catch (Exception e) {
            log.error("Failed to get ID from request: {}", request.getClass().getSimpleName(), e);
            throw new BusinessException(ErrorCode.PARAMS_ERROR, "Invalid request ID");
        }
    }

    /**
     * Set user ID to query request using reflection
     * If query request doesn't have setUserId method, operation is silently ignored
     *
     * @param queryRequest query request object
     * @param userId       user ID to set
     */
    public static void setUserIdToQuery(Object queryRequest, Long userId) {
        try {
            Method setUserIdMethod = queryRequest.getClass().getMethod("setUserId", Long.class);
            setUserIdMethod.invoke(queryRequest, userId);
        } catch (NoSuchMethodException e) {
            // Query request doesn't have setUserId method, which is acceptable
            log.debug("Query request {} doesn't have setUserId method", queryRequest.getClass().getSimpleName());
        } catch (Exception e) {
            log.error("Failed to set userId for query request: {}", queryRequest.getClass().getSimpleName(), e);
            // Don't throw exception here, as it's not critical
        }
    }

    /**
     * Get pagination info from query request
     *
     * @param queryRequest query request object
     * @return array containing [current, pageSize]
     * @throws BusinessException if reflection fails
     */
    public static long[] getPaginationInfo(Object queryRequest) {
        try {
            Method getCurrentMethod = queryRequest.getClass().getMethod("getCurrent");
            Method getPageSizeMethod = queryRequest.getClass().getMethod("getPageSize");

            Object current = getCurrentMethod.invoke(queryRequest);
            Object pageSize = getPageSizeMethod.invoke(queryRequest);

            // Handle both int and long types
            long currentLong = current instanceof Integer ? ((Integer) current).longValue() : (Long) current;
            long pageSizeLong = pageSize instanceof Integer ? ((Integer) pageSize).longValue() : (Long) pageSize;

            return new long[]{currentLong, pageSizeLong};
        } catch (Exception e) {
            log.error("Failed to get pagination info from query request: {}", queryRequest.getClass().getSimpleName(), e);
            throw new BusinessException(ErrorCode.PARAMS_ERROR, "Invalid pagination parameters");
        }
    }
}