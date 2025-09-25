package com.yanhuan.techprep.utils;

import org.apache.commons.lang3.StringUtils;

public class SqlUtils {

    /**
     * Validate sort field to prevent SQL injection
     *
     * @param sortField
     * @return
     */
    public static boolean validSortField(String sortField) {
        if (StringUtils.isBlank(sortField)) {
            return false;
        }
        return !StringUtils.containsAny(sortField, "=", "(", ")", " ");
    }
}
