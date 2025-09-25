package com.yanhuan.techprep.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yanhuan.techprep.annotation.AuthCheck;
import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.DeleteRequest;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.constant.UserConstant;
import com.yanhuan.techprep.exception.BusinessException;
import com.yanhuan.techprep.exception.ThrowUtils;
import com.yanhuan.techprep.model.dto.user.UserAddRequest;
import com.yanhuan.techprep.model.dto.user.UserLoginRequest;
import com.yanhuan.techprep.model.dto.user.UserQueryRequest;
import com.yanhuan.techprep.model.dto.user.UserRegisterRequest;
import com.yanhuan.techprep.model.dto.user.UserUpdateMyRequest;
import com.yanhuan.techprep.model.dto.user.UserUpdateRequest;
import com.yanhuan.techprep.model.entity.User;
import com.yanhuan.techprep.model.vo.LoginUserVO;
import com.yanhuan.techprep.model.vo.UserVO;
import com.yanhuan.techprep.service.UserService;
import com.yanhuan.techprep.utils.ControllerUtils;

import java.util.List;
import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.util.DigestUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import static com.yanhuan.techprep.service.impl.UserServiceImpl.SALT;

@RestController
@RequestMapping("/user")
@Slf4j
public class UserController {

    @Resource
    private UserService userService;


    @PostMapping("/register")
    public BaseResponse<Long> userRegister(@RequestBody UserRegisterRequest userRegisterRequest) {
        if (userRegisterRequest == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        String userAccount = userRegisterRequest.getUserAccount();
        String userPassword = userRegisterRequest.getUserPassword();
        String checkPassword = userRegisterRequest.getCheckPassword();
        if (StringUtils.isAnyBlank(userAccount, userPassword, checkPassword)) {
            return null;
        }
        long result = userService.userRegister(userAccount, userPassword, checkPassword);
        return ResultUtils.success(result);
    }

    @PostMapping("/login")
    public BaseResponse<LoginUserVO> userLogin(@RequestBody UserLoginRequest userLoginRequest, HttpServletRequest request) {
        if (userLoginRequest == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        String userAccount = userLoginRequest.getUserAccount();
        String userPassword = userLoginRequest.getUserPassword();
        if (StringUtils.isAnyBlank(userAccount, userPassword)) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        LoginUserVO loginUserVO = userService.userLogin(userAccount, userPassword, request);
        return ResultUtils.success(loginUserVO);
    }

    @PostMapping("/logout")
    public BaseResponse<Boolean> userLogout(HttpServletRequest request) {
        if (request == null) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        boolean result = userService.userLogout(request);
        return ResultUtils.success(result);
    }

    @GetMapping("/get/login")
    public BaseResponse<LoginUserVO> getLoginUser(HttpServletRequest request) {
        User user = userService.getLoginUser(request);
        return ResultUtils.success(userService.getLoginUserVO(user));
    }

    // endregion

    // region CRUD operations

    @PostMapping("/add")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Long> addUser(@RequestBody UserAddRequest userAddRequest, HttpServletRequest request) {
        ControllerUtils.validateRequest(userAddRequest, false);

        User user = ControllerUtils.convertToEntity(userAddRequest, User.class);

        String password = userAddRequest.getUserPassword();
        if (StringUtils.isBlank(password)) {
            password = "12345678";
        }
        String encryptPassword = DigestUtils.md5DigestAsHex((SALT + password).getBytes());
        user.setUserPassword(encryptPassword);

        boolean result = userService.save(user);
        ControllerUtils.validateOperationResult(result);

        return ResultUtils.success(user.getId());
    }

    @PostMapping("/delete")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> deleteUser(@RequestBody DeleteRequest deleteRequest, HttpServletRequest request) {
        ControllerUtils.validateDeleteRequest(deleteRequest);

        boolean result = userService.removeById(deleteRequest.getId());
        return ResultUtils.success(result);
    }

    @PostMapping("/update")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> updateUser(@RequestBody UserUpdateRequest userUpdateRequest, HttpServletRequest request) {
        ControllerUtils.validateRequest(userUpdateRequest, true);

        User user = ControllerUtils.convertToEntity(userUpdateRequest, User.class);

        boolean result = userService.updateById(user);
        ControllerUtils.validateOperationResult(result);

        return ResultUtils.success(true);
    }

    @GetMapping("/get")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<User> getUserById(long id, HttpServletRequest request) {
        if (id <= 0) {
            throw new BusinessException(ErrorCode.PARAMS_ERROR);
        }
        User user = userService.getById(id);
        ThrowUtils.throwIf(user == null, ErrorCode.NOT_FOUND_ERROR);
        return ResultUtils.success(user);
    }

    @GetMapping("/get/vo")
    public BaseResponse<UserVO> getUserVOById(long id, HttpServletRequest request) {
        BaseResponse<User> response = getUserById(id, request);
        User user = response.getData();
        return ResultUtils.success(userService.getUserVO(user));
    }

    @PostMapping("/list/page")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Page<User>> listUserByPage(@RequestBody UserQueryRequest userQueryRequest, HttpServletRequest request) {
        long current = userQueryRequest.getCurrent();
        long size = userQueryRequest.getPageSize();
        Page<User> userPage = userService.page(new Page<>(current, size),
                userService.getQueryWrapper(userQueryRequest));
        return ResultUtils.success(userPage);
    }

    @PostMapping("/list/page/vo")
    public BaseResponse<Page<UserVO>> listUserVOByPage(@RequestBody UserQueryRequest userQueryRequest, HttpServletRequest request) {
        ControllerUtils.validateRequest(userQueryRequest, false);

        long current = userQueryRequest.getCurrent();
        long size = userQueryRequest.getPageSize();
        ThrowUtils.throwIf(size > 20, ErrorCode.PARAMS_ERROR);

        Page<User> userPage = userService.page(new Page<>(current, size),
                userService.getQueryWrapper(userQueryRequest));
        Page<UserVO> userVOPage = new Page<>(current, size, userPage.getTotal());
        List<UserVO> userVO = userService.getUserVO(userPage.getRecords());
        userVOPage.setRecords(userVO);
        return ResultUtils.success(userVOPage);
    }

    // endregion

    @PostMapping("/update/my")
    public BaseResponse<Boolean> updateMyUser(@RequestBody UserUpdateMyRequest userUpdateMyRequest, HttpServletRequest request) {
        ControllerUtils.validateRequest(userUpdateMyRequest, false);

        User loginUser = userService.getLoginUser(request);
        User user = ControllerUtils.convertToEntity(userUpdateMyRequest, User.class);
        user.setId(loginUser.getId());

        boolean result = userService.updateById(user);
        ControllerUtils.validateOperationResult(result);

        return ResultUtils.success(true);
    }
}
