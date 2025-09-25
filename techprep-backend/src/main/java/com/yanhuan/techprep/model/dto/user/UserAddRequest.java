package com.yanhuan.techprep.model.dto.user;

import java.io.Serializable;
import lombok.Data;

@Data
public class UserAddRequest implements Serializable {

    /**
     * User nickname
     */
    private String userName;

    /**
     * Account
     */
    private String userAccount;

    /**
     * User avatar
     */
    private String userAvatar;

    /**
     * User role: user, admin
     */
    private String userRole;

    /**
     * User password
     */
    private String userPassword;

    private static final long serialVersionUID = 1L;
}